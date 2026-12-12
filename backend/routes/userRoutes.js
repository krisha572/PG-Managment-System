import express from "express";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import Room from "../models/Room.js";
import { protect, ownerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

const getUserId = (req) => req.user._id || req.user.id;


// ==========================================
// OWNER PROFILE - GET
// GET /api/users/profile
// ==========================================

router.get("/profile", protect, ownerOnly, async (req, res) => {
  try {
    const user = await User.findById(getUserId(req)).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Owner not found",
      });
    }

    res.status(200).json({
      success: true,
      profile: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// ==========================================
// OWNER PROFILE - UPDATE
// PUT /api/users/profile
// ==========================================

router.put("/profile", protect, ownerOnly, async (req, res) => {
  try {
    const { name, email, phone, pgName, address } = req.body;
    const userId = getUserId(req);

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: userId },
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      {
        name: name.trim(),
        email: normalizedEmail,
        phone: phone || "",
        pgName: pgName || "",
        address: address || "",
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Owner not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Owner profile updated successfully",
      profile: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// ==========================================
// OWNER CHANGE PASSWORD
// PUT /api/users/change-password
// ==========================================

router.put("/change-password", protect, ownerOnly, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current and new password are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters",
      });
    }

    const user = await User.findById(getUserId(req));

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Owner not found",
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// ==========================================
// USER PROFILE - GET
// GET /api/users/my-profile
// ==========================================

router.get("/my-profile", protect, async (req, res) => {
  try {
    const user = await User.findById(getUserId(req))
      .select("-password")
      .populate("assignedRoom");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      profile: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// ==========================================
// USER PROFILE - UPDATE
// PUT /api/users/my-profile
// ==========================================

router.put("/my-profile", protect, async (req, res) => {
  try {
    const userId = getUserId(req);
    const { name, email, phone, address } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: userId },
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "This email is already registered",
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      {
        name: name.trim(),
        email: normalizedEmail,
        phone: phone || "",
        address: address || "",
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .select("-password")
      .populate("assignedRoom");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profile: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// ==========================================
// USER MY ROOM
// GET /api/users/my-room
// ==========================================

router.get("/my-room", protect, async (req, res) => {
  try {
    const user = await User.findById(getUserId(req))
      .populate("assignedRoom");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      room: user.assignedRoom,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// ==========================================
// OWNER - GET ALL USERS
// GET /api/users
// ==========================================

router.get("/", protect, ownerOnly, async (req, res) => {
  try {
    const users = await User.find({ role: "User" })
      .select("-password")
      .populate("assignedRoom");

    res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// ==========================================
// OWNER - ADD USER
// POST /api/users
// ==========================================

router.post("/", protect, ownerOnly, async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      address,
      assignedRoom,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    let room = null;

    if (assignedRoom) {
      room = await Room.findById(assignedRoom);

      if (!room) {
        return res.status(404).json({
          success: false,
          message: "Selected room not found",
        });
      }

      const availableBeds =
        Number(room.totalBeds || 0) -
        Number(room.occupiedBeds || 0);

      if (availableBeds <= 0) {
        return res.status(400).json({
          success: false,
          message: "Selected room is full",
        });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone || "",
      address: address || "",
      role: "User",
      assignedRoom: assignedRoom || null,
      admissionDate: assignedRoom ? new Date() : null,
    });

    if (room) {
      room.occupiedBeds = Number(room.occupiedBeds || 0) + 1;
      await room.save();
    }

    const newUser = await User.findById(user._id)
      .select("-password")
      .populate("assignedRoom");

    res.status(201).json({
      success: true,
      message: "User added successfully",
      user: newUser,
    });
  } catch (error) {
    console.error("ADD USER ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// ==========================================
// OWNER - UPDATE USER
// PUT /api/users/:id
// ==========================================

router.put("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      address,
      assignedRoom,
      password,
    } = req.body;

    const user = await User.findOne({
      _id: req.params.id,
      role: "User",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update name
    if (name !== undefined) {
      user.name = name.trim();
    }

    // Update email
    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Email already registered",
        });
      }

      user.email = normalizedEmail;
    }

    // Update phone and address
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;

    // Update password if provided
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 6 characters",
        });
      }

      user.password = await bcrypt.hash(password, 10);
    }

    // ROOM ASSIGNMENT
    if (Object.prototype.hasOwnProperty.call(req.body, "assignedRoom")) {
      const oldRoomId = user.assignedRoom
        ? user.assignedRoom.toString()
        : null;

      const newRoomId = assignedRoom
        ? assignedRoom.toString()
        : null;

      if (oldRoomId !== newRoomId) {
        let newRoom = null;
        let oldRoom = null;

        // Check selected room
        if (newRoomId) {
          newRoom = await Room.findById(newRoomId);

          if (!newRoom) {
            return res.status(404).json({
              success: false,
              message: "Selected room not found",
            });
          }

          const availableBeds =
            Number(newRoom.totalBeds || 0) -
            Number(newRoom.occupiedBeds || 0);

          if (availableBeds <= 0) {
            return res.status(400).json({
              success: false,
              message: "Selected room is full",
            });
          }
        }

        // Find previous room
        if (oldRoomId) {
          oldRoom = await Room.findById(oldRoomId);
        }

        // Save new room in user document
        user.assignedRoom = newRoom ? newRoom._id : null;
        user.admissionDate = newRoom ? new Date() : null;

        await user.save();

        // Release previous room bed
        if (oldRoom) {
          oldRoom.occupiedBeds = Math.max(
            0,
            Number(oldRoom.occupiedBeds || 0) - 1
          );

          await oldRoom.save();
        }

        // Occupy selected room bed
        if (newRoom) {
          newRoom.occupiedBeds =
            Number(newRoom.occupiedBeds || 0) + 1;

          await newRoom.save();
        }
      } else {
        await user.save();
      }
    } else {
      await user.save();
    }

    // Return updated user with room details
    const updatedUser = await User.findById(user._id)
      .select("-password")
      .populate("assignedRoom");

    res.status(200).json({
      success: true,
      message: "User and room assignment updated successfully",
      user: updatedUser,
    });

  } catch (error) {
    console.error("UPDATE USER ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// ==========================================
// OWNER - DELETE USER
// DELETE /api/users/:id
// ==========================================

router.delete("/:id", protect, ownerOnly, async (req, res) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      role: "User",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.assignedRoom) {
      const room = await Room.findById(user.assignedRoom);

      if (room) {
        room.occupiedBeds = Math.max(
          0,
          Number(room.occupiedBeds || 0) - 1
        );

        await room.save();
      }
    }

    await User.findByIdAndDelete(user._id);

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("DELETE USER ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;