"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signToken = signToken;
exports.verifyToken = verifyToken;
exports.getUserFromAuthHeader = getUserFromAuthHeader;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || 'change-me';
function signToken(user) {
    const payload = {
        userId: user.userId,
        email: user.email,
        username: user.username,
    };
    return jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}
function verifyToken(token) {
    return jsonwebtoken_1.default.verify(token, JWT_SECRET);
}
function getUserFromAuthHeader(authorization) {
    if (!authorization) {
        throw new Error('Missing Authorization header');
    }
    const parts = authorization.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
        throw new Error('Invalid Authorization header');
    }
    const token = parts[1];
    return verifyToken(token);
}
