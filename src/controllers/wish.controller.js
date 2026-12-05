
const Wish = require("../models/Wish");
const Guest = require("../models/Guest");

// ======================================
// KHÁCH GỬI LỜI CHÚC
// ======================================
exports.createWish = async (req, res) => {
  try {
    const guestName =
      typeof req.body.guestName === "string"
        ? req.body.guestName.trim()
        : "Bạn";

    const message =
      typeof req.body.message === "string"
        ? req.body.message.trim()
        : "";

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập lời chúc",
      });
    }

    if (message.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Lời chúc phải có ít nhất 2 ký tự",
      });
    }

    if (message.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Lời chúc tối đa 1000 ký tự",
      });
    }

    const wish = await Wish.create({
      guestId: null,
      guestName: guestName || "Bạn",
      message,
    });

    return res.status(201).json({
      success: true,
      message: "Gửi lời chúc thành công",
      data: wish,
    });
  } catch (error) {
    console.error("Create wish error:", error);

    return res.status(500).json({
      success: false,
      message: "Không thể gửi lời chúc",
    });
  }
};

// ======================================
// ADMIN LẤY DANH SÁCH LỜI CHÚC
// ======================================
exports.getWishes = async (req, res) => {
  try {
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    const filter = search
      ? {
          $or: [
            {
              guestName: {
                $regex: search,
                $options: "i",
              },
            },
            {
              message: {
                $regex: search,
                $options: "i",
              },
            },
          ],
        }
      : {};

    const [wishes, total] = await Promise.all([
      Wish.find(filter)
        .sort({ createdAt: -1 })
        .lean(),

      Wish.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      data: wishes,
      total,
    });
  } catch (error) {
    console.error("Get wishes error:", error);

    return res.status(500).json({
      success: false,
      message: "Không thể lấy danh sách lời chúc",
    });
  }
};

// ======================================
// ADMIN XÓA LỜI CHÚC
// ======================================
exports.deleteWish = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "ID lời chúc không hợp lệ",
      });
    }

    const wish = await Wish.findByIdAndDelete(id);

    if (!wish) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy lời chúc",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Xóa lời chúc thành công",
    });
  } catch (error) {
    console.error("Delete wish error:", error);

    return res.status(500).json({
      success: false,
      message: "Không thể xóa lời chúc",
    });
  }
};
