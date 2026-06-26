import { useState } from "react";

import HeroSection from "../components/auth/HeroSection";
import LoginForm from "../components/auth/LoginForm";
import SignupForm from "../components/auth/SignupForm";

export default function Auth() {

    const [isLogin,setIsLogin]=useState(true);

    return(

        <div className="auth-container">

            <HeroSection/>

            <div className="auth-card">

                <div className="auth-box">

                    <h2>

                        {isLogin
                        ? "Welcome Back 👋"
                        : "Create Account"}

                    </h2>

                    <p>

                        {isLogin
                        ? "Sign in to continue optimizing your grocery expenses."
                        : "Join GroceryIQ and start saving money."}

                    </p>

                    <div className="tabs">

                        <button

                            className={
                                isLogin
                                ?"active"
                                :""
                            }

                            onClick={()=>
                                setIsLogin(true)
                            }

                        >

                            Login

                        </button>

                        <button

                            className={
                                !isLogin
                                ?"active"
                                :""
                            }

                            onClick={()=>
                                setIsLogin(false)
                            }

                        >

                            Sign Up

                        </button>

                    </div>

                    {

                        isLogin

                        ?

                        <LoginForm/>

                        :

                        <SignupForm/>

                    }

                </div>

            </div>

        </div>

    );

}