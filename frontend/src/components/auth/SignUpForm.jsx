import { useState } from "react";
import axios from "axios";

export default function SignupForm(){

    const[showPassword,setShowPassword]=useState(false);

    const[loading,setLoading]=useState(false);

    const[error,setError]=useState("");

    const[formData,setFormData]=useState({

        name:"",
        email:"",
        password:""

    });

    const handleChange=(e)=>{

        setFormData({

            ...formData,

            [e.target.name]:e.target.value

        });

    };

    const handleSubmit=async(e)=>{

        e.preventDefault();

        setLoading(true);

        setError("");

        try{

            await axios.post(

                "http://localhost:5000/api/auth/register",

                formData

            );

            alert("Account Created Successfully!");

        }

        catch(err){

            setError(

                err.response?.data?.message ||

                "Signup Failed"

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

                <label>Full Name</label>

                <div className="input-wrapper">

                    <input

                        name="name"

                        placeholder="John Doe"

                        value={formData.name}

                        onChange={handleChange}

                        required

                    />

                </div>

            </div>

            <div className="form-group">

                <label>Email</label>

                <div className="input-wrapper">

                    <input

                        type="email"

                        name="email"

                        placeholder="Enter email"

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

                        placeholder="Create password"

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

                    "Creating Account..."

                    :

                    "Create Account"

                }

            </button>

            <div className="auth-footer">

                Already have an account?

                <span>

                    {" "}Login

                </span>

            </div>

        </form>

    );

}