import React, {useState} from 'react';
import './registration.css';
import { Link } from 'react-router-dom';
import EmailIcon from '@mui/icons-material/Email';
import PasswordIcon from '@mui/icons-material/Password';
import PersonIcon from '@mui/icons-material/Person';

const Register= ()=>{
    const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
});

    const [message, setMessage] = useState("");
    
    const [action, setAction] = useState("Register");

    const handleRegisterClick = () => {
    setAction("Register");
    };

    const handleLoginClick = () => {
        setAction("Login");
    };
    
    const handleChange = (e) => {
    setFormData({
        ...formData,
        [e.target.name]: e.target.value
        });
    };  

    const handleSubmit = async () => {
    try {
        const endpoint = action === "Register"
            ? "http://localhost:5000/api/auth/register"
            : "http://localhost:5000/api/auth/login";

        const response = await fetch(endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(
                action === "Register"
                    ? formData
                    : {
                        email: formData.email,
                        password: formData.password
                    }
            )
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Something went wrong");
        }

        setMessage(data.message || "Success!");

    } catch (error) {
        setMessage(error.message);
    }
};
    return (
     <div className="container">
        <div className="header">
            <div className="text">{action}</div>
            
        </div>
        <div className="inputs">
            {action==="Login"?<div></div>:<div className="input">
                <PersonIcon className="PersonIcon" />
                <input
                    type="text"
                    name="name"
                    placeholder="Name"
                    value={formData.name}
                    onChange={handleChange}
                 />
            </div>}
            
        </div>
            
        <div className="inputs">
            <div className="input">
                <EmailIcon className="EmailIcon" />
                <input 
                    type="email" 
                    name="email"
                    placeholder="Email"
                    value={formData.email}
                    OnChange={handleChange} 
                />
            </div>
        </div>
            <div className="inputs">
                <div className="input">
                    <PasswordIcon className="PasswordIcon" />
                    <input 
                        type="password"
                        name="password" 
                        placeholder="Password"
                        value={formData.password} 
                        onChange={handleChange}
                    />
                </div>
        </div>
           <div className="submit-container">

    <button
        className={action === "Register" ? "submit" : "submit gray"}
        onClick={handleRegisterClick}
    >
        Register
    </button>

    <button
        className={action === "Login" ? "submit" : "submit gray"}
        onClick={handleLoginClick}
    >
        Login
    </button>

</div>

<button className="submit" onClick={handleSubmit}>
    {action}
</button>
    </div>
    )
};

export default Register;