import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import Timer from "../../components/MockInterview/Timer";
import QuestionCard from "../../components/MockInterview/QuestionCard";
import AnswerInput from "../../components/MockInterview/AnswerInput";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import Swal from "sweetalert2";
import * as faceapi from "face-api.js";
import API_BASE_URL from "../../utils/api.js";

export default function PracticeInterview() {
    const { sessionId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [questions, setQuestions] = useState(location.state?.questions || []);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [sessionDuration] = useState(600); // 10 minutes

    // Proctoring Refs
    const videoRef = useRef(null);
    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const animationFrameRef = useRef(null);
    const faceIntervalRef = useRef(null);
    const [warnings, setWarnings] = useState(0);

    useEffect(() => {
        if (questions.length === 0) {
            fetchQuestions();
        }

        // 1. Initialize Proctoring System
        startProctoring();

        // 2. Tab Switching Detection
        const handleVisibilityChange = () => {
            if (document.hidden) {
                triggerWarning("Do not switch tabs!");
            }
        };
        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            stopProctoring();
        };
    }, [sessionId]);

    const triggerWarning = (reason) => {
        setWarnings((prev) => {
            const newWarnings = prev + 1;
            if (newWarnings >= 3) {
                Swal.fire({
                    title: "Interview Terminated",
                    text: "You have exceeded the maximum number of cheating warnings.",
                    icon: "error",
                    confirmButtonText: "Return to Dashboard",
                    allowOutsideClick: false
                }).then(() => {
                    navigate("/mock-interview");
                });
            } else {
                Swal.fire({
                    title: "Suspicious Activity Detected!",
                    text: `${reason} (Warning ${newWarnings} of 3)`,
                    icon: "warning"
                });
            }
            return newWarnings;
        });
    };

    const startProctoring = async () => {
        try {
            // Load Face API Models
            await Promise.all([
                faceapi.nets.tinyFaceDetector.loadFromUri('https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@0.22.2/weights'),
                faceapi.nets.faceLandmark68Net.loadFromUri('https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@0.22.2/weights')
            ]);
            
            // IMPORTANT: disable browser DSP. Defaults strip background voices /
            // ambient noise, which is exactly what we need for cheat detection.
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false,
                },
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }

            // Face Tracking Interval
            faceIntervalRef.current = setInterval(async () => {
                if (videoRef.current && videoRef.current.readyState === 4) {
                    const detection = await faceapi.detectSingleFace(
                        videoRef.current,
                        new faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.5 })
                    );
                    
                    if (!detection) {
                        triggerWarning("Face not clearly visible or looking away. Please look at the screen.");
                    }
                }
            }, 3000);

            // Audio Noise / Voice Detection.
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            audioContextRef.current = new AudioContext();
            // Chrome autoplay policy can leave AudioContext suspended even after
            // a user gesture; without resume() the analyser returns pure silence.
            if (audioContextRef.current.state === "suspended") {
                try { await audioContextRef.current.resume(); } catch (e) {}
            }
            analyserRef.current = audioContextRef.current.createAnalyser();
            const source = audioContextRef.current.createMediaStreamSource(stream);
            source.connect(analyserRef.current);
            analyserRef.current.fftSize = 2048;
            const bufferLength = analyserRef.current.fftSize;
            const timeData = new Uint8Array(bufferLength);

            // Detection params — tuned to catch quieter/outside voices.
            const WINDOW_SIZE = 20;            // ~2s window at 100ms sampling
            const SPEECH_RMS_THRESHOLD = 3.5;  // raw RMS (silence ~0.5-1.5, distant voice ~3-8)
            const SPEECH_RATIO = 0.25;         // 25% of window loud => warn
            const SAMPLE_INTERVAL_MS = 100;
            const recent = [];
            let lastWarnAt = 0;
            let logTick = 0;

            const checkNoiseLevel = () => {
                if (!analyserRef.current) return;
                analyserRef.current.getByteTimeDomainData(timeData);

                // RMS amplitude around the 128 midpoint (silence).
                let sumSq = 0;
                for (let i = 0; i < bufferLength; i++) {
                    const v = timeData[i] - 128;
                    sumSq += v * v;
                }
                const rms = Math.sqrt(sumSq / bufferLength);

                // Live debug — open DevTools to watch values and tune the
                // threshold for your hardware. Logs once per second.
                if (++logTick % 10 === 0) {
                    console.log("[proctor mic] RMS=", rms.toFixed(2),
                                "ctxState=", audioContextRef.current?.state);
                }

                recent.push(rms > SPEECH_RMS_THRESHOLD ? 1 : 0);
                if (recent.length > WINDOW_SIZE) recent.shift();

                if (recent.length === WINDOW_SIZE) {
                    const loudCount = recent.reduce((a, b) => a + b, 0);
                    const ratio = loudCount / WINDOW_SIZE;
                    const now = Date.now();
                    if (ratio >= SPEECH_RATIO && now - lastWarnAt > 8000) {
                        lastWarnAt = now;
                        triggerWarning("Voice or background noise detected. Please ensure you are alone and silent.");
                        recent.length = 0; // reset window after warning
                    }
                }
            };
            // Sample on a fixed interval so it keeps running even when the tab
            // throttles requestAnimationFrame, and so timing isn't FPS-dependent.
            animationFrameRef.current = setInterval(checkNoiseLevel, SAMPLE_INTERVAL_MS);

        } catch (err) {
            Swal.fire("Proctoring Failed", "Camera and Microphone permissions are strictly required to take this mock interview.", "error");
        }
    };

    const stopProctoring = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            videoRef.current.srcObject.getTracks().forEach(track => track.stop());
        }
        if (audioContextRef.current) {
            audioContextRef.current.close();
        }
        if (animationFrameRef.current) {
            clearInterval(animationFrameRef.current);
        }
        if (faceIntervalRef.current) {
            clearInterval(faceIntervalRef.current);
        }
    };

    const fetchQuestions = async () => {
        try {
            setLoading(true);
            const response = await axios.get(
                `${API_BASE_URL}/api/v1/interviews/${sessionId}/questions`,
                { withCredentials: true }
            );
            if (response.data.status) {
                setQuestions(response.data.result.questions);
            }
        } catch (err) {
            // setError("Failed to load questions");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const currentQuestion = questions[currentQuestionIndex];
    const currentAnswer = answers[currentQuestionIndex] || "";

    const handleAnswerChange = (text) => {
        setAnswers({
            ...answers,
            [currentQuestionIndex]: text
        });
    };

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    };

    const handlePrevious = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);
            setError(null);

            // Format answers for submission
            const submissionAnswers = questions.map((q, idx) => ({
                questionId: q._id,
                userAnswer: answers[idx] || "",
                timeSpent: 120
            }));

            const response = await axios.post(
                `${API_BASE_URL}/api/v1/interviews/submit`,
                {
                    sessionId,
                    answers: submissionAnswers
                },
                { withCredentials: true }
            );

            if (response.data.status) {
                navigate(`/mock-interview/results/${sessionId}`);
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to submit answers");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading && questions.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
            </div>
        );
    }

    if (!currentQuestion) {
        return <div className="text-center py-12">No questions found</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4 max-w-4xl">
                {/* Header with Timer */}
                <div className="mb-8">
                    <Timer duration={sessionDuration} onTimeUp={handleSubmit} />
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8 text-red-700">
                        {error}
                    </div>
                )}

                {/* Question */}
                <QuestionCard
                    questionNumber={currentQuestionIndex + 1}
                    totalQuestions={questions.length}
                    question={currentQuestion.question}
                    difficulty={currentQuestion.difficulty}
                />

                {/* Answer Input */}
                <AnswerInput
                    value={currentAnswer}
                    onChange={(e) => handleAnswerChange(e.target.value)}
                    characterCount={currentAnswer.length}
                />

                {/* Tips */}
                {currentQuestion.tips && currentQuestion.tips.length > 0 && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6 mb-6">
                        <p className="font-semibold text-blue-900 mb-2">Tips:</p>
                        <ul className="list-disc list-inside text-blue-800 text-sm">
                            {currentQuestion.tips.map((tip, idx) => (
                                <li key={idx}>{tip}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex justify-between mt-8">
                    <button
                        onClick={handlePrevious}
                        disabled={currentQuestionIndex === 0}
                        className={`flex items-center px-6 py-2 rounded-lg font-medium transition-colors ${
                            currentQuestionIndex === 0
                                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200"
                        }`}
                    >
                        <FiArrowLeft className="mr-2" />
                        Previous
                    </button>

                    {currentQuestionIndex === questions.length - 1 ? (
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className={`flex items-center px-6 py-2 rounded-lg font-medium text-white transition-colors ${
                                loading
                                    ? "bg-blue-400 cursor-not-allowed"
                                    : "bg-blue-600 hover:bg-blue-700"
                            }`}
                        >
                            {loading ? "Submitting..." : "Submit Interview"}
                        </button>
                    ) : (
                        <button
                            onClick={handleNext}
                            className="flex items-center px-6 py-2 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                        >
                            Next
                            <FiArrowRight className="ml-2" />
                        </button>
                    )}
                </div>
            </div>

            {/* Floating Proctoring Video */}
            <div className="fixed bottom-6 right-6 flex flex-col items-center">
                <video 
                    ref={videoRef} 
                    autoPlay 
                    muted 
                    className="w-48 h-36 object-cover rounded-lg shadow-2xl border-2 border-red-500 bg-gray-900" 
                />
                <div className="mt-2 bg-red-100 text-red-700 text-xs font-bold px-3 py-1 rounded-full animate-pulse tracking-wider">
                    ● PROCTORING ACTIVE
                </div>
                <div className="mt-1 text-xs font-semibold text-gray-500">
                    Strikes: <span className="text-red-600">{warnings}/3</span>
                </div>
            </div>

        </div>
    );
}
