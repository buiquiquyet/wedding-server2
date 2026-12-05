const Guest = require("../models/Guest");
const slugify = require("../utils/slugify");

const CLIENT_URL =
  process.env.CLIENT_URL || "http://localhost:5173";

const INVITATION_PATH = "/vantuyenthudieuwedding";

const createUniqueSlug = async (name, excludeId = null) => {
  const baseSlug = slugify(name);

  if (!baseSlug) {
    throw new Error("Tên khách mời không hợp lệ");
  }

  let slug = baseSlug;
  let count = 1;

  while (true) {
    const query = { slug };

    if (excludeId) {
      query._id = { $ne: excludeId };
    }

    const existingGuest = await Guest.findOne(query);

    if (!existingGuest) return slug;

    slug = `${baseSlug}-${count}`;
    count++;
  }
};

// GET /api/guests
exports.getGuests = async (req, res) => {
  try {
    const { search = "" } = req.query;

    const filter = search
      ? { name: { $regex: search, $options: "i" } }
      : {};

    const guests = await Guest.find(filter).sort({
      createdAt: -1,
    });

    res.json({
      success: true,
      data: guests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Không thể lấy danh sách khách mời",
    });
  }
};

// POST /api/guests
exports.createGuest = async (req, res) => {
  try {
    const name = req.body.name?.trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập tên khách mời",
      });
    }

    const slug = await createUniqueSlug(name);

    const invitationUrl =
      `${CLIENT_URL}${INVITATION_PATH}/${slug}`;

    const guest = await Guest.create({
      name,
      slug,
      invitationUrl,
    });

    res.status(201).json({
      success: true,
      message: "Thêm khách mời thành công",
      data: guest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Không thể thêm khách mời",
    });
  }
};

// PUT /api/guests/:id
exports.updateGuest = async (req, res) => {
  try {
    const { id } = req.params;
    const name = req.body.name?.trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Tên khách mời không được để trống",
      });
    }

    const guest = await Guest.findById(id);

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy khách mời",
      });
    }

    const slug = await createUniqueSlug(name, id);

    guest.name = name;
    guest.slug = slug;
    guest.invitationUrl =
      `${CLIENT_URL}${INVITATION_PATH}/${slug}`;

    await guest.save();

    res.json({
      success: true,
      message: "Cập nhật khách mời thành công",
      data: guest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Không thể cập nhật khách mời",
    });
  }
};

// DELETE /api/guests/:id
exports.deleteGuest = async (req, res) => {
  try {
    const guest = await Guest.findByIdAndDelete(req.params.id);

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy khách mời",
      });
    }

    res.json({
      success: true,
      message: "Xóa khách mời thành công",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Không thể xóa khách mời",
    });
  }
};
// GET /api/guests/slug/:slug
exports.getGuestBySlug = async (req, res) => {
  try {
    const guest = await Guest.findOne({
      slug: req.params.slug,
    });

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy thông tin khách mời",
      });
    }

    res.json({
      success: true,
      data: guest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Không thể lấy thông tin khách mời",
    });
  }
};