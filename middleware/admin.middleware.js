const adminMiddleware = (req, res, next) => {
  // Middleware này chạy sau authMiddleware, nên sẽ có req.user
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Truy cập bị từ chối. Yêu cầu quyền quản trị viên.' });
  }
};

export default adminMiddleware;