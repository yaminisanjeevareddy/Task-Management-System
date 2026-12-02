export default function Register() {
    return (
        <div className="register-container">
            <input type="text" name="username" 
            placeholder="Username" required/>
                <br/>
            <input type="password" name="password"
            placeholder="Password" required/>
            <br/>
            <input type="password" name="confirmPassword"
            placeholder="Confirm Password" required/>
            <br/>
            <button type="submit">REGISTER</button>
            </div>
    )
}