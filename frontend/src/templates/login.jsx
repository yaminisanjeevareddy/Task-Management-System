export default function Login() {
    return (
        <div className="login-container">
            <input type="text" name="username" 
            placeholder="Username" required/>
                <br/>
            <input type="password" name="password"
            placeholder="Password" required/>
            <br/>
            <button type="submit">LOGIN</button>
            </div>
    )
}