import express from 'express'
import * as taskService from '../service/taskService.js'

const router = express.Router()

router.post("/createtask", async (req, res)=>{
    //console.log(req.body)
    res.json(await taskService.createTask(req.body, req.headers["token"]))
});

router.get("/getalltasks/:PAGE/:SIZE", async (req, res)=>{
    res.json(await taskService.getAllTasks(req.headers["token"], parseInt(req.params.PAGE), parseInt(req.params.SIZE)))
});

router.delete("/deletetask/:ID", async (req, res)=>{
    res.json(await taskService.deleteById(req.headers.token, req.params.ID))
});

router.get("/gettask/:ID", async (req, res)=>{
    res.json(await taskService.findById(req.headers.token, req.params.ID))
});

router.put("/updatetask/:ID", async (req, res)=>{
    res.json(await taskService.updateById(req.headers.token, req.params.ID, req.body))
});

router.get("/vectorsearch/:QUERY", async (req, res)=>{
    res.json(await taskService.vectorSearch(req.headers.token, req.params.QUERY))
});
// Add this login endpoint to your Node.js backend
router.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user by email
    const user = await Task.findOne({ email });
    
    if (!user) {
      return res.status(401).json({ code: 401, message: "Invalid credentials" });
    }
    
    // In production, compare hashed passwords
    if (user.password !== password) {
      return res.status(401).json({ code: 401, message: "Invalid credentials" });
    }
    
    res.json({
      code: 200,
      status: "success",
      message: "Login successful",
      user: {
        userId: user._id,
        username: user.username,
        email: user.email,
        role: user.role || "USER"
      },
      token: "mock-token-" + user._id
    });
    
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
});

// Test endpoint - add this
router.get("/test", async (req, res) => {
    console.log("✅ Test endpoint hit!");
    console.log("Headers:", req.headers);
    console.log("Token header:", req.headers.token);
    res.json({ 
        message: "Backend is reachable!", 
        tokenReceived: req.headers.token || "No token",
        headers: req.headers 
    });
});
export default router