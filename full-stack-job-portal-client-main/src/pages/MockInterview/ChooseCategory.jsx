import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { FiArrowLeft } from "react-icons/fi";
import API_BASE_URL from "../../utils/api.js";

export default function ChooseCategory() {
    const { category } = useParams();
    const navigate = useNavigate();
    const [difficulty, setDifficulty] = useState("Easy");
    const [questionsCount, setQuestionsCount] = useState(5);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleStartInterview = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await axios.post(
                `${API_BASE_URL}/api/v1/interviews/start`,
                {
                    category,
                    jobRole: category,
                    difficulty,
                    totalQuestions: questionsCount
                },
                {
                    withCredentials: true
                }
            );

            if (response.data.status) {
                // Navigate to practice interview page with session ID
                navigate(`/mock-interview/practice/${response.data.result.sessionId}`, {
                    state: { questions: response.data.result.questions }
                });
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to start interview");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const difficulties = [
        { level: "Easy", description: "Good for beginners", color: "green" },
        { level: "Medium", description: "For intermediate candidates", color: "yellow" },
        { level: "Hard", description: "Challenge yourself", color: "red" }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-12">
            <div className="container mx-auto px-4 max-w-2xl">
                {/* Back Button */}
                <button
                    onClick={() => navigate("/mock-interview")}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8 font-semibold"
                >
                    <FiArrowLeft /> Back
                </button>

                {/* Header */}
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        {category} Interview
                    </h1>
                    <p className="text-gray-600">Choose difficulty level and number of questions</p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8 text-red-700">
                        {error}
                    </div>
                )}

                {/* Difficulty Selection */}
                <div className="bg-white rounded-lg border border-gray-200 p-8 mb-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Select Difficulty Level</h2>
                    <div className="grid grid-cols-1 gap-4">
                        {difficulties.map((d) => (
                            <label
                                key={d.level}
                                className={`p-4 rounded-lg border-2 cursor-pointer transition ${
                                    difficulty === d.level
                                        ? `border-${d.color}-500 bg-${d.color}-50`
                                        : "border-gray-200 hover:border-gray-300"
                                }`}
                            >
                                <div className="flex items-center">
                                    <input
                                        type="radio"
                                        name="difficulty"
                                        value={d.level}
                                        checked={difficulty === d.level}
                                        onChange={(e) => setDifficulty(e.target.value)}
                                        className="w-4 h-4"
                                    />
                                    <div className="ml-4">
                                        <p className="font-semibold text-gray-900">{d.level}</p>
                                        <p className="text-sm text-gray-600">{d.description}</p>
                                    </div>
                                </div>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Number of Questions */}
                <div className="bg-white rounded-lg border border-gray-200 p-8 mb-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Number of Questions</h2>
                    <div className="flex items-center gap-4">
                        <input
                            type="range"
                            min="3"
                            max="20"
                            value={questionsCount}
                            onChange={(e) => setQuestionsCount(Number(e.target.value))}
                            className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                        <span className="text-3xl font-bold text-blue-600 min-w-[60px] text-right">
                            {questionsCount}
                        </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-4">
                        Estimated time: ~{questionsCount * 2} minutes
                    </p>
                </div>

                {/* Start Button */}
                <button
                    onClick={handleStartInterview}
                    disabled={loading}
                    className={`w-full py-3 px-6 rounded-lg font-bold text-white text-lg transition ${
                        loading
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-blue-600 hover:bg-blue-700 active:scale-95"
                    }`}
                >
                    {loading ? "Starting Interview..." : "Start Interview"}
                </button>
            </div>
        </div>
    );
}
