let userController = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "hello user",
  });
};

module.exports = { userController };
