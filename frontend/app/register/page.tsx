// This code handles UI of register page, get data from user, validates all input fields and return if there are any errors

"use client"; //client Component
import { useState} from "react"; //To store form data in state
import { useRouter } from "next/navigation"; //Helps to navigate from register to login after an account creation
import Link from "next/link";   //works same as anchor tag
export default function RegisterPage() {

  const router = useRouter(); //Navigation

  //State componnets to store User data
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("MEMBER");

  //To handle error:error state component is used
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  const handleSubmit = async (e) => {
    //To prevent form auto submission to browser
    e.preventDefault();

    //To reset the past errors Faced
    setError("");
    setLoading(true);
    try {
     //request to backedn and wait until it gets response
       const res = await fetch("http://localhost:5000/register", {
        method: "POST", 
        headers: { "Content-Type": "application/json" }, //informs backend that incoming data is of JSON type
        body: JSON.stringify({ name, email, password, role }), //converts js variables to JSON format
      });

      const data = await res.json(); //reads the response from the server
      if (!res.ok) {
           setError(data.message || data.error || "Registration failed");
        setLoading(false);
        return;
      }
      router.push("/login"); //If registration is successful navigate to login
    } catch {
      setError("Cannot connect to server. Make sure Flask is running on port 5000."); // To report internal server error or backend error
      setLoading(false); 
    }
  };
  return (
    <div className="auth-container">
      <div className="auth-card">


        <h2 className="auth-title">Create an Account</h2>
        <p className="auth-subtitle">Join the Task Management System</p>
        {error && <div className="auth-error">{error}</div>} 
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Steve"
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="steve@example.com"
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="form-select"
            >
              <option value="MEMBER">Team Member</option>
              <option value="PROJECT_MANAGER">Project Manager</option>
             
            </select>
          </div>
          <button type="submit" disabled={loading} className="auth-button">
            {loading ? "Creating Account..." : "Register"}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account?{" "}
          <Link href="/login" className="auth-link">
            Sign in
          </Link>
        </p>


      </div>
    </div>
  );
}


