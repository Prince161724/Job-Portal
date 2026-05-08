/* eslint-disable react/no-unescaped-entities */
import React, { useState, useEffect, useRef } from "react";
import styled from "styled-components";
import Logo from "../components/Logo";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API_BASE_URL from "../utils/api.js";

import { useForm } from "react-hook-form";
import axios from "axios";
import Swal from "sweetalert2";
import { useUserContext } from "../context/UserContext";

const Login = () => {
    const { handleFetchMe } = useUserContext();
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm();

    const [isLoading, setIsLoading] = useState(false);
    const [loginRole, setLoginRole] = useState("user"); // "user" or "recruiter"
    const googleBtnRef = useRef(null);

    let navigate = useNavigate();
    let location = useLocation();
    let from = location.state?.from?.pathname || "/"; // to navigate right location after login

    // Initialize Google Sign-In button
    useEffect(() => {
        const initGoogle = () => {
            if (window.google && googleBtnRef.current) {
                window.google.accounts.id.initialize({
                    client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
                    callback: handleGoogleResponse,
                });
                window.google.accounts.id.renderButton(googleBtnRef.current, {
                    theme: "outline",
                    size: "large",
                    width: "100%",
                    text: "signin_with",
                    shape: "rectangular",
                });
            }
        };

        // Google script might load after component mounts
        if (window.google) {
            initGoogle();
        } else {
            const interval = setInterval(() => {
                if (window.google) {
                    clearInterval(interval);
                    initGoogle();
                }
            }, 100);
            return () => clearInterval(interval);
        }
    }, []);

    const handleGoogleResponse = async (response) => {
        setIsLoading(true);
        try {
            const res = await axios.post(
                `${API_BASE_URL}/api/v1/auth/google`,
                { credential: response.credential },
                { withCredentials: true }
            );
            Swal.fire({
                icon: "success",
                title: "Welcome!",
                text: res?.data?.message,
                confirmButtonColor: "#3b82f6",
                timer: 1500,
                showConfirmButton: false,
            });
            await handleFetchMe();

            const actualRole = res?.data?.role;
            if (actualRole === "recruiter") {
                navigate("/dashboard/add-jobs");
            } else if (actualRole === "admin") {
                navigate("/dashboard");
            } else {
                navigate("/");
            }
        } catch (error) {
            const errMsg = error?.response?.data?.message || error?.response?.data || "Google login failed. Please try again.";
            Swal.fire({
                icon: "error",
                title: "Login Failed",
                text: errMsg,
                confirmButtonColor: "#3b82f6",
            });
        }
        setIsLoading(false);
    };

    const onSubmit = async (data) => {
        setIsLoading(true);
        // posting
        try {
            const response = await axios.post(
                `${API_BASE_URL}/api/v1/auth/login`,
                data,
                {
                    withCredentials: true,
                }
            );
            Swal.fire({
                icon: "success",
                title: "Welcome Back!",
                text: response?.data?.message,
                confirmButtonColor: "#3b82f6",
                timer: 1500,
                showConfirmButton: false,
            });
            await handleFetchMe();
            
            // Validate role matches what they selected
            const actualRole = response?.data?.role;
            
            if (loginRole === "recruiter" && actualRole !== "recruiter" && actualRole !== "admin") {
                Swal.fire({
                    icon: "error",
                    title: "Access Denied",
                    text: "This account is not registered as an Employer/Recruiter.",
                    confirmButtonColor: "#3b82f6",
                });
                return;
            }

            // Redirect based on actual role
            if (actualRole === "recruiter") {
                navigate("/dashboard/add-jobs");
            } else if (actualRole === "admin") {
                navigate("/dashboard");
            } else {
                navigate("/");
            }
            reset();
        } catch (error) {
            const errMsg = error?.response?.data?.message || error?.response?.data || "Something went wrong. Please try again.";
            Swal.fire({
                icon: "error",
                title: "Login Failed",
                text: errMsg,
                confirmButtonColor: "#3b82f6",
            });
        }
        setIsLoading(false);
    };

    return (
        <Wrapper>
            <div className="container">
                <div className="flex justify-center">
                    <Logo />
                </div>
                <h1>Login</h1>
                
                {/* Role Toggle Tabs */}
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '25px', marginTop: '15px', gap: '10px' }}>
                    <button 
                        type="button" 
                        onClick={() => setLoginRole("user")}
                        style={loginRole === "user" ? activeTabStyle : inactiveTabStyle}
                    >
                        Candidate
                    </button>
                    <button 
                        type="button" 
                        onClick={() => setLoginRole("recruiter")}
                        style={loginRole === "recruiter" ? activeTabStyle : inactiveTabStyle}
                    >
                        Employer
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
                    <div className="row">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            name="email"
                            placeholder="Email@example.com"
                            {...register("email", {
                                required: {
                                    value: true,
                                    message: "A valid email is required",
                                },
                            })}
                        />
                        {errors?.email && (
                            <span className="text-[10px] font-semibold text-red-600 mt-1 pl-1 tracking-wider">
                                {errors?.email?.message}
                            </span>
                        )}
                    </div>
                    <div className="row">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            name="password"
                            placeholder="Type Here"
                            {...register("password", {
                                required: {
                                    value: true,
                                    message: "Password is required",
                                },
                            })}
                        />
                        {errors?.password && (
                            <span className="text-[10px] font-semibold text-red-600 mt-1 pl-1 tracking-wider">
                                {errors?.password?.message}
                            </span>
                        )}
                    </div>
                    <div className="flex justify-center">
                        <button type="submit" className="submit-btn" disabled={isLoading}>
                            {isLoading ? "Loading..." : `Login as ${loginRole === 'recruiter' ? 'Employer' : 'Candidate'}`}
                        </button>
                    </div>
                </form>

                {/* Google Sign-In Divider */}
                <div className="divider">
                    <span>OR</span>
                </div>

                {/* Google Sign-In Button */}
                <div className="google-btn-wrapper">
                    <div ref={googleBtnRef} id="google-signin-btn"></div>
                </div>

                <div className="">
                    <p className="text-center text-[11px] font-semibold opacity-9 mt-4">
                        Don't have an account? 
                        {loginRole === "recruiter" ? (
                            <Link className="ml-1 link" to="/recruiter/register">
                                Register as Employer
                            </Link>
                        ) : (
                            <Link className="ml-1 link" to="/register">
                                Create Candidate Account
                            </Link>
                        )}
                    </p>
                </div>
            </div>
        </Wrapper>
    );
};

const activeTabStyle = {
    padding: "8px 16px",
    background: "#3b82f6",
    color: "white",
    border: "none",
    borderRadius: "20px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
    margin: "0"
};

const inactiveTabStyle = {
    padding: "8px 16px",
    background: "#f1f5f9",
    color: "#64748b",
    border: "none",
    borderRadius: "20px",
    cursor: "pointer",
    fontWeight: "500",
    fontSize: "13px",
    margin: "0"
};

const Wrapper = styled.div`
    width: 100%;
    min-height: 100vh;
    background: #f9faff;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 30px 0;
    .container {
        background: var(--color-white);
        max-width: 360px;
        width: 100%;
        padding: 58px 44px;
        border: 1px solid #e1e2f0;
        border-radius: 4px;
        box-shadow: 0 0 5px 0 rgba(42, 45, 48, 0.12);
        transition: all 0.3s ease;
    }
    h1 {
        margin-top: 20px;
        text-align: center;
        text-transform: capitalize;
        font-size: calc(1rem + 0.5vw);
        font-weight: 600;
        color: var(--color-primary);
    }
    form {
        margin-top: calc(1rem + 0.9vw);
    }

    .row {
        display: flex;
        flex-direction: column;
        margin-bottom: 20px;
    }

    .row label {
        font-size: 12px;
        color: var(--color-black);
        font-weight: 400;
        margin-bottom: 2px;
    }

    .row input {
        flex: 1;
        padding: 8px 10px;
        border: 1px solid #d6d8e6;
        border-radius: 4px;
        font-size: 12px;
        font-weight: 500;
        transition: all 0.2s ease-out;
    }

    .row input:focus {
        outline: none;
        box-shadow: inset 2px 2px 5px 0 rgba(42, 45, 48, 0.12);
    }

    .row input::placeholder {
        color: var(--color-black);
        opacity: 0.7;
    }

    .submit-btn {
        width: 100%;
        min-width: 90px;
        padding: 10px;
        font-size: 15px;
        font-weight: 600;
        letter-spacing: 1px;
        background: var(--color-accent);
        color: var(--color-white);
        border: none;
        border-radius: 6px;
        cursor: pointer;
        margin: 15px auto 0;
        transition: background 0.2s ease-out;
    }

    .submit-btn:hover {
        background: var(--color-primary);
    }
    .submit-btn:disabled {
        background: var(--color-gray);
        color: var(--color-black);
        cursor: not-allowed;
    }

    .divider {
        display: flex;
        align-items: center;
        margin: 20px 0 15px;
        span {
            padding: 0 12px;
            color: #94a3b8;
            font-size: 12px;
            font-weight: 600;
            white-space: nowrap;
        }
        &::before,
        &::after {
            content: "";
            flex: 1;
            height: 1px;
            background: #e2e8f0;
        }
    }

    .google-btn-wrapper {
        display: flex;
        justify-content: center;
        margin-bottom: 5px;
    }

    @media (max-width: 458px) {
        .container {
            width: 90%;
            padding: 30px 0;
        }
        form {
            padding: 0 20px;
        }
        .divider {
            margin-left: 20px;
            margin-right: 20px;
        }
        .google-btn-wrapper {
            padding: 0 20px;
        }
    }
    p .link {
        text-transform: capitalize;
        color: var(--color-primary);
    }
    p .link:hover {
        text-decoration: underline;
    }
`;

export default Login;
