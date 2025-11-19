import express from "express";

import {
  createGroup,
  getAllMyGroups,
  getGroupbyID,
  editGroupData,
  addMemberToGroup,
  removerMemberFromGroup,
  deleteGroup,
} from "../controllers/group.controller";

import authenticateUser from "../middlewares/authenticate";

const router = express.Router();

router.post("/create", authenticateUser, createGroup);
router.post("/:id/add-member", authenticateUser, addMemberToGroup);

router.get("/allmygroups", authenticateUser, getAllMyGroups);
router.get("/mygroup/:id", authenticateUser, getGroupbyID);

router.patch("/update/:id", authenticateUser, editGroupData);

router.delete(
  "/:id/remove-member/:memberId",
  authenticateUser,
  removerMemberFromGroup
);

router.delete("/delete/:id", authenticateUser, deleteGroup);

export default router;
