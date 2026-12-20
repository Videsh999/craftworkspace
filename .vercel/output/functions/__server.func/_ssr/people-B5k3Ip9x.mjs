import { r as createServerFn } from "./ssr.mjs";
import { t as createSsrRpc } from "./createSsrRpc-B2Izd0c7.mjs";
import { l as authMiddleware } from "./actor-B-sPx1E6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/people-B5k3Ip9x.js
var enrollEmployee = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("e37c4335e4a9357aa4c8f59ebdca42ef5cd6dd0e6f363f6656e939f0c012cd48"));
var updateEmployee = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("ddd8aa2223805cfa66b3ab970729655993aeff56eed1d0ad6f8f3a1b6b4f7dce"));
var getEmployee = createServerFn({ method: "GET" }).validator((id) => id).middleware([authMiddleware]).handler(createSsrRpc("c46560c2f9c0611d56dcb57289fdc80f2e28388e420cfc2de0b3c59a7aa3e43f"));
var createDepartment = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("cc78eda34cda3efbb4ec8ee35a47b5bf25192cb2daa17763b828f10cf70d88c8"));
var createTeam = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("be059087a561207d7009e3affdae4bf7ce55825a00827de7ebbea556aa0ad469"));
var addTeamMember = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("e70944e9e8cfc7bfff2e58b45dbef092decc6f1ac6b3b1acca0f08e33069ddc3"));
var addProjectMember = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("815acc2a07a197e59ef5c40c0e8eb1d1910e34351c967092e6dae469e6c42c1b"));
var updateProjectMemberRole = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("4a0576a6a27d790f824e44b4a39a833ddbe1b7bffcafaa699778ff26361b5e80"));
var getInvitation = createServerFn({ method: "GET" }).validator((token) => token).handler(createSsrRpc("5189d8464f7ee74ef013dee3bafe4091b2d0e273247025008a65078009402937"));
var acceptInvitation = createServerFn({ method: "POST" }).validator((token) => token).middleware([authMiddleware]).handler(createSsrRpc("42f175cf2ea06b986f9e9ae45a0285e71d37fc4a1b03b623a0b6db6766264e68"));
var getEmployeeInvite = createServerFn({ method: "GET" }).validator((profileId) => profileId).middleware([authMiddleware]).handler(createSsrRpc("0fc7629cec4427977b3057f45f776095ad302376fb82f8a730b42f2efcd2ebb4"));
var createAnnouncement = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("9becb063cbc890fc7c8593dd902390a4d4e0681a352064129fa518659c3d9d5b"));
var updateOrgSettings = createServerFn({ method: "POST" }).validator((data) => data).middleware([authMiddleware]).handler(createSsrRpc("87bafe2938a189cee4300e5a52b365cc9a2b5daf8d1a76b83e6464033714ff4b"));
var listDepartments = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("5ee461b4a0c456c03572865f4686b96998f61e7d7215b3905cf80801ddc7e851"));
var listAnnouncements = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("5e72e0cabfada41a517ce8ac95fa1d791e779ac4c0228dd6be1aebf91ba9e98d"));
//#endregion
export { createDepartment as a, getEmployee as c, listAnnouncements as d, listDepartments as f, updateProjectMemberRole as h, createAnnouncement as i, getEmployeeInvite as l, updateOrgSettings as m, addProjectMember as n, createTeam as o, updateEmployee as p, addTeamMember as r, enrollEmployee as s, acceptInvitation as t, getInvitation as u };
