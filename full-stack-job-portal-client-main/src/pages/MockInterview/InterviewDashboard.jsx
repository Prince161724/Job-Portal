import React, { useEffect, useState } from "react";
import axios from "axios";
import CategoryCard from "../../components/MockInterview/CategoryCard";
import { FiArrowRight } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../../utils/api.js";

export default function InterviewDashboard() {
    const [categories, setCategories] = useState([{
    name: "JavaScript",
    questionsCount: 42
  },
  {
    name: "React",
    questionsCount: 38
  },
  {
    name: "TypeScript",
    questionsCount: 27
  },
  {
    name: "HTML & CSS",
    questionsCount: 35
  },
  {
    name: "Node.js",
    questionsCount: 23
  },
  {
    name: "Python",
    questionsCount: 31
  },
  {
    name: "Data Structures",
    questionsCount: 19
  },
  {
    name: "Algorithms",
    questionsCount: 25
  },
  {
    name: "SQL",
    questionsCount: 17
  },
  {
    name: "Git",
    questionsCount: 14
  }]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_BASE_URL}/api/v1/interviews/categories`);
            if (response.data.status) {
                setCategories(response.data.result);
            }
        } catch (err) {
            // setError("Failed to load categories. Please try again.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCategoryClick = (category) => {
        navigate(`/mock-interview/choose/${category.name}`);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
            <div className="container mx-auto px-4 py-12">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                        🎤 Mock Interview Practice
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Practice your interview skills with our comprehensive question bank. Choose a category,
                        answer questions, and get detailed feedback to improve your performance.
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8 text-red-700">
                        {error}
                    </div>
                )}

                {/* Categories Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {categories.map((category) => (
                        <CategoryCard
                            key={category.name}
                            category={category.name}
                            questionsCount={category.questionsCount}
                            onClick={() => handleCategoryClick(category)}
                        />
                    ))}
                </div>

                {/* Features Section */}
                <div className="bg-white rounded-lg border border-gray-200 p-8 mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">How It Works</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                                <span className="text-xl">1️⃣</span>
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-2">Choose Category</h3>
                            <p className="text-gray-600 text-sm">Select a job category and difficulty level</p>
                        </div>
                        <div className="flex flex-col items-center text-center">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                                <span className="text-xl">2️⃣</span>
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-2">Answer Questions</h3>
                            <p className="text-gray-600 text-sm">Answer interview questions under timed conditions</p>
                        </div>
                        <div className="flex flex-col items-center text-center">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                                <span className="text-xl">3️⃣</span>
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-2">Get Feedback</h3>
                            <p className="text-gray-600 text-sm">Receive detailed feedback and improve your answers</p>
                        </div>
                    </div>
                </div>

                {/* Tips Section */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">💡 Tips for Success</h2>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
                        <li className="flex items-start">
                            <span className="text-blue-600 font-bold mr-3">✓</span>
                            <p>Take your time to provide thoughtful, detailed answers</p>
                        </li>
                        <li className="flex items-start">
                            <span className="text-blue-600 font-bold mr-3">✓</span>
                            <p>Practice regularly to build confidence and improve performance</p>
                        </li>
                        <li className="flex items-start">
                            <span className="text-blue-600 font-bold mr-3">✓</span>
                            <p>Review feedback carefully and understand areas for improvement</p>
                        </li>
                        <li className="flex items-start">
                            <span className="text-blue-600 font-bold mr-3">✓</span>
                            <p>Compare your answers with sample answers to learn better approaches</p>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
