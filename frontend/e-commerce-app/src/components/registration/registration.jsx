import React, {useState} from 'react';
import './registration.css';
import EmailIcon from '@mui/icons-material/Email';
import PasswordIcon from '@mui/icons-material/Password';
import PersonIcon from '@mui/icons-material/Person';
import { useNavigate } from 'react-router-dom';

const Register= ()=>{
    const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
});

    const [message, setMessage] = useState("");
    
    const [action, setAction] = useState("Register");

    const navigate = useNavigate();

    const handleRegisterClick = () => {
    setAction("Register");
    };

    const handleLoginClick = () => {
        setAction("Login");
    };
    
    const handleLogout = () => {
    localStorage.removeItem("token");
    navigate('/');
};

    const handleChange = (e) => {
    setFormData({
        ...formData,
        [e.target.name]: e.target.value
        });
    };  

    const handleSubmit = async () => {
    try {
        //Check if the form is empty
         if (!formData.email || !formData.password) {
            setMessage("Please enter your email and password");
            return;
        }

        if (action === "Register" && !formData.name) {
            setMessage("Please enter your name");
            return;
        }
        const endpoint = action === "Register"
            ? "http://localhost:5000/users/userRegistration"
            : "http://localhost:5000/users/login";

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

        if (data.token) {
        localStorage.setItem("token", data.token);

        navigate('/homePage');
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
        <div className="toggle">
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
                    onChange={handleChange}
                     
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

    
</div>

<button className="submit" onClick={handleSubmit}>
    {action}
</button>
    </div>
    )
};

export default Register;