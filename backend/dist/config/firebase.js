"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.storage = exports.firebaseAuth = exports.db = exports.firebaseAdmin = void 0;
const firebase_admin_1 = __importDefault(require("firebase-admin"));
const firebase_service_account_json_1 = __importDefault(require("../firebase-service-account.json"));
const env_1 = require("./env");
if (!firebase_admin_1.default.apps.length) {
    firebase_admin_1.default.initializeApp({
        credential: firebase_admin_1.default.credential.cert(firebase_service_account_json_1.default),
        storageBucket: env_1.env.FIREBASE_STORAGE_BUCKET,
    });
}
exports.firebaseAdmin = firebase_admin_1.default;
exports.db = firebase_admin_1.default.firestore();
exports.firebaseAuth = firebase_admin_1.default.auth();
exports.storage = firebase_admin_1.default.storage();
