import { useState } from "react";
import axios from "axios";

export default function LoginForm() {

    const [showPassword,setShowPassword]=useState(false);

    const [loading,setLoading]=useState(false);

    const [error,setError]=useState("");

    const [formData,setFormData]=useState({

        email:"",
        password:"",
        rememberMe:false

    });

    const handleChange=(e)=>{

        const{name,value,type,checked}=e.target;

        setFormData({

            ...formData,

            [name]:

            type==="checkbox"

            ?checked

            :value

        });

    };

    const handleSubmit=async(e)=>{

        e.preventDefault();

        setLoading(true);

        setError("");

        try{

            const res=await axios.post(

                "http://localhost:5000/api/auth/login",

                formData

            );

            localStorage.setItem(

                "token",

                res.data.token

            );

            alert("Login Successful!");

        }

        catch(err){

            setError(

                err.response?.data?.message ||

                "Login Failed"

            );

        }

        finally{

            setLoading(false);

        }

    };

    return(

        <form

            className="auth-form"

            onSubmit={handleSubmit}

        >

            <div className="form-group">

                <label>Email</label>

                <div className="input-wrapper">

                    <input

                        type="email"

                        name="email"

                        placeholder="Enter your email"

                        value={formData.email}

                        onChange={handleChange}

                        required

                    />

                </div>

            </div>

            <div className="form-group">

                <label>Password</label>

                <div className="input-wrapper">

                    <input

                        type={

                            showPassword

                            ?"text"

                            :"password"

                        }

                        name="password"

                        placeholder="Enter password"

                        value={formData.password}

                        onChange={handleChange}

                        required

                    />

                    <span

                        className="password-toggle"

                        onClick={()=>setShowPassword(!showPassword)}

                    >

                        {showPassword?"🙈":"👁"}

                    </span>

                </div>

            </div>

            <div className="options-row">

                <label className="checkbox">

                    <input

                        type="checkbox"

                        name="rememberMe"

                        checked={formData.rememberMe}

                        onChange={handleChange}

                    />

                    Remember Me

                </label>

                <a

                    href="#"

                    className="forgot-password"

                >

                    Forgot Password?

                </a>

            </div>

            {

                error &&

                <p

                    style={{

                        color:"#ef4444",

                        fontSize:"14px"

                    }}

                >

                    {error}

                </p>

            }

            <button

                className="primary-btn"

                disabled={loading}

            >

                {

                    loading

                    ?

                    "Signing In..."

                    :

                    "Sign In"

                }

            </button>

            <div className="divider">

                OR

            </div>

            <button

                type="button"

                className="secondary-btn"

                onClick={()=>{

                    setFormData({

                        email:"demo@groceryiq.com",

                        password:"123456",

                        rememberMe:true

                    });

                }}

            >

                Continue with Demo Account

            </button>

            <div className="auth-footer">

                Don't have an account?

                <span>

                    {" "}Sign Up

                </span>

            </div>

        </form>

    );

}