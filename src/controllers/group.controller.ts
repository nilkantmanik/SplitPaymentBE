import { Request, Response } from "express";

import catchAsync from "../utils/catchAsync";
import { errorHandler, successHandler } from "../utils/Responsehandlers";
import GroupModel from "../models/group.model";
import { isValidMongoId } from "../utils/validMongoId";

export const createGroup = catchAsync(async (req: Request, res: Response) => {
  const { name, description, groupAvatar, members } = req.body;

  if (!members || !name) {
    return errorHandler(res, "Required feilds missing");
  }

  const uniqueMembers = [...new Set(members)];

  let MembersFormatted = uniqueMembers.map((i: any) => ({
    user: i,
    isAdmin: false,
  }));
  const creater = (req as any).user;

  const createrExists = MembersFormatted.find((i: any) => i.user == creater);

  if (createrExists) {
    MembersFormatted = MembersFormatted.map((i: any) => {
      if (i.user.toString() === creater.toString()) {
        return {
          ...i,
          isAdmin: true,
        };
      }
      return i;
    });
  } else {
    MembersFormatted.push({
      user: creater,
      isAdmin: true,
    });
  }

  const payload = {
    name,
    description,
    groupAvatar,
    members: MembersFormatted,
    createdBy: creater,
  };

  const group = await GroupModel.create(payload);

  return successHandler(res, group, "Group Created Successfully", 201);
});

export const getAllMyGroups = catchAsync(
  async (req: Request, res: Response) => {
    const UserId = (req as any).user;

    const groups = await GroupModel.find({
      $or: [{ createdBy: UserId }, { "members.user": UserId }],
    })
      .populate("members.user", "name email avatar phoneNumber")
      .populate("createdBy", "name email avatar phoneNumber");

    return successHandler(res, groups, "Groups fetched SuccessFully", 200);
  }
);
export const getGroupbyID = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!isValidMongoId(id)) {
    return errorHandler(res, "Invlaid group id");
  }
  const group = await GroupModel.findById(id)
    .populate("members.user", "name email avatar phoneNumber")
    .populate("createdBy", "name email avatar phoneNumber");

  if (!group) {
    return errorHandler(res, "Group does not exists");
  }

  return successHandler(res, group, "Groups fetched SuccessFully", 200);
});

export const editGroupData = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!isValidMongoId(id)) {
    return errorHandler(res, "Invlaid group id");
  }

  const group = await GroupModel.findById(id);

  if (!group) {
    return errorHandler(res, "Group does not exists");
  }

  const userId = (req as any).user;

  // Only creator or admin can edit group
  const isCreator = group.createdBy.toString() === userId.toString();
  const isAdmin = group.members.some(
    (m) => m.user.toString() === userId.toString() && m.isAdmin === true
  );

  if (!isCreator && !isAdmin) {
    return errorHandler(res, "Not authorized to edit this group", 403);
  }

  const { name, description, groupAvatar } = req.body;

  if (name) group.name = name;
  if (description) group.description = description;
  if (groupAvatar) group.groupAvatar = groupAvatar;

  await group.save();

  return successHandler(res, group, "Group Updated successfully");
});
export const addMemberToGroup = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (!isValidMongoId(id)) {
      return errorHandler(res, "Invalid group id");
    }

    const group = await GroupModel.findById(id);

    if (!group) {
      return errorHandler(res, "Group does not exist");
    }

    const userId = (req as any).user;

    // Only creator or admin can add members
    // const isCreator = group.createdBy.toString() === userId.toString();
    const isAdmin = group.members.some(
      (m) => m.user.toString() === userId.toString() && m.isAdmin === true
    );
    // !isCreator &&
    if (!isAdmin) {
      return errorHandler(res, "Not authorized to add members", 403);
    }

    const { members } = req.body;

    // Validate members array
    if (!Array.isArray(members) || members.length === 0) {
      return errorHandler(res, "Members must be a non-empty array");
    }

    // Clean + unique
    const uniqueMembers = [...new Set(members)];

    // Filter out invalid ObjectIds
    const validMembers = uniqueMembers.filter((m) => isValidMongoId(m));

    // Prevent adding creator again
    const creatorId = group.createdBy.toString();
    const finalMembers = validMembers.filter((m) => m !== creatorId);

    // Remove users who already exist in group
    const existingMembers = group.members.map((i) => i.user.toString());

    const membersToAdd = finalMembers.filter(
      (m) => !existingMembers.includes(m)
    );

    // Build payload
    const formatted = membersToAdd.map((id) => ({
      user: id,
      isAdmin: false,
      joinedAt: new Date(),
      status: "active" as any,
    }));

    // Add to group
    group.members.push(...formatted);
    await group.save();

    // Return populated data
    const populatedGroup = await GroupModel.findById(id)
      .populate("members.user", "name email avatar phoneNumber")
      .populate("createdBy", "name email avatar phoneNumber");

    return successHandler(
      res,
      populatedGroup,
      "Members added successfully",
      200
    );
  }
);

export const removerMemberFromGroup = catchAsync(
  async (req: Request, res: Response) => {
    const { id, memberId } = req.params;

    if (!isValidMongoId(id)) {
      return errorHandler(res, "Invlaid group id");
    }

    const group = await GroupModel.findById(id);

    if (!group) {
      return errorHandler(res, "Group does not exists");
    }

    const userId = (req as any).user;

    // Only creator or admin can edit group
    // const isCreator = group.createdBy.toString() === userId.toString();
    const isAdmin = group.members.some(
      (m) => m.user.toString() === userId.toString() && m.isAdmin === true
    );

    if (!isAdmin) {
      return errorHandler(res, "Not authorized to edit this group", 403);
    }

    // if(userId.toString() == memberId.toString())

    // if (memberId === userId.toString()) {
    //     return errorHandler(res, "Use 'leave group' endpoint instead", 400);
    //   }

    // Check if member exists
    const memberExists = group.members.some(
      (m) => m.user.toString() === memberId
    );

    if (!memberExists) {
      return errorHandler(res, "User is not a member of this group", 404);
    }

    // Remove the member
    group.members = group.members.filter((m) => m.user.toString() !== memberId);

    await group.save();

    return successHandler(res, group, "Group Updated successfully");
  }
);

export const deleteGroup = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!isValidMongoId(id)) {
    return errorHandler(res, "Invalid group id");
  }

  const group = await GroupModel.findById(id);

  if (!group) {
    return errorHandler(res, "Group does not exist");
  }

  const userId = (req as any).user;

  // Only creator can delete
  const isCreator = group.createdBy.toString() === userId.toString();

  if (!isCreator) {
    return errorHandler(
      res,
      "Only the group creator can delete this group",
      403
    );
  }

  await GroupModel.findByIdAndDelete(id);

  return successHandler(res, null, "Group deleted successfully", 200);
});
