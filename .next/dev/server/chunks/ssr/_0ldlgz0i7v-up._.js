module.exports = [
"[project]/.next-internal/server/app/page/actions.js { ACTIONS_MODULE0 => \"[project]/src/app/actions/inquiry.ts [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "60abf99a623d04a5c0f9d2657816cd106b046b1534",
    ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$actions$2f$inquiry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["sendInquiry"]
]);
var __TURBOPACK__imported__module__$5b$project$5d2f2e$next$2d$internal$2f$server$2f$app$2f$page$2f$actions$2e$js__$7b$__ACTIONS_MODULE0__$3d3e$__$225b$project$5d2f$src$2f$app$2f$actions$2f$inquiry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$2922$__$7d$__$5b$app$2d$rsc$5d$__$28$server__actions__loader$2c$__ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i('[project]/.next-internal/server/app/page/actions.js { ACTIONS_MODULE0 => "[project]/src/app/actions/inquiry.ts [app-rsc] (ecmascript)" } [app-rsc] (server actions loader, ecmascript) <locals>');
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$actions$2f$inquiry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/actions/inquiry.ts [app-rsc] (ecmascript)");
}),
"[project]/.next-internal/server/app/page/actions.js { ACTIONS_MODULE0 => \"[project]/src/app/actions/inquiry.ts [app-rsc] (ecmascript)\" } [app-rsc] (server actions loader, ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$actions$2f$inquiry$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/actions/inquiry.ts [app-rsc] (ecmascript)");
;
}),
"[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/action-validate.js [app-rsc] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

// This function ensures that all the exported values are valid server actions,
// during the runtime. By definition all actions are required to be async
// functions, but here we can only check that they are functions.
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "ensureServerEntryExports", {
    enumerable: true,
    get: function() {
        return ensureServerEntryExports;
    }
});
function ensureServerEntryExports(actions) {
    for(let i = 0; i < actions.length; i++){
        const action = actions[i];
        if (typeof action !== 'function') {
            throw new Error(`A "use server" file can only export async functions, found ${typeof action}.\nRead more: https://nextjs.org/docs/messages/invalid-use-server-value`);
        }
    }
}
}),
"[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/server-reference.js [app-rsc] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

/* eslint-disable import/no-extraneous-dependencies */ Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "registerServerReference", {
    enumerable: true,
    get: function() {
        return _server.registerServerReference;
    }
});
const _server = __turbopack_context__.r("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-server-dom-turbopack-server.js [app-rsc] (ecmascript)");
}),
"[project]/src/app/actions/inquiry.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/* __next_internal_action_entry_do_not_use__ [{"60abf99a623d04a5c0f9d2657816cd106b046b1534":{"name":"sendInquiry"}},"src/app/actions/inquiry.ts",""] */ __turbopack_context__.s([
    "sendInquiry",
    ()=>sendInquiry
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/server-reference.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$site$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/site.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/build/webpack/loaders/next-flight-loader/action-validate.js [app-rsc] (ecmascript)");
;
;
const LIMITS = {
    name: 120,
    email: 200,
    phone: 40,
    city: 120,
    message: 5000
};
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Faster than this from page load to send is a bot, not a person. */ const MIN_FILL_MS = 2500;
async function sendInquiry(_previous, formData) {
    const field = (key)=>String(formData.get(key) ?? "").trim();
    if (field("website")) return {
        status: "sent"
    };
    const startedAt = Number(field("started"));
    if (startedAt && Date.now() - startedAt < MIN_FILL_MS) return {
        status: "sent"
    };
    const inquiry = {
        name: field("name").slice(0, LIMITS.name),
        email: field("email").slice(0, LIMITS.email),
        phone: field("phone").slice(0, LIMITS.phone),
        city: field("city").slice(0, LIMITS.city),
        message: field("message").slice(0, LIMITS.message)
    };
    if (!inquiry.name) return {
        status: "invalid",
        message: "Please add your name."
    };
    if (!EMAIL_PATTERN.test(inquiry.email)) {
        return {
            status: "invalid",
            message: "Please check your email address."
        };
    }
    const key = process.env.RESEND_API_KEY;
    if (!key) {
        console.warn("[inquiry] RESEND_API_KEY is not set; the form falls back to the visitor's email app.");
        return {
            status: "unconfigured"
        };
    }
    const text = [
        "A new inquiry from the website.",
        "",
        `Name: ${inquiry.name}`,
        `Email: ${inquiry.email}`,
        ...inquiry.phone ? [
            `Phone: ${inquiry.phone}`
        ] : [],
        ...inquiry.city ? [
            `City / region: ${inquiry.city}`
        ] : [],
        "",
        inquiry.message || "(No message.)",
        "",
        "Reply to this email to answer them directly."
    ].join("\n");
    try {
        const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${key}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                from: process.env.CONTACT_FROM_EMAIL || "Timberfry website <onboarding@resend.dev>",
                to: [
                    process.env.CONTACT_TO_EMAIL || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$site$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["STUDIO_EMAIL"]
                ],
                reply_to: inquiry.email,
                subject: `Website inquiry from ${inquiry.name}`,
                text
            })
        });
        if (!response.ok) {
            console.error("[inquiry] Resend refused the email:", response.status, await response.text().catch(()=>""));
            return {
                status: "error"
            };
        }
    } catch (error) {
        console.error("[inquiry] Could not reach Resend:", error);
        return {
            status: "error"
        };
    }
    return {
        status: "sent"
    };
}
;
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$action$2d$validate$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureServerEntryExports"])([
    sendInquiry
]);
(0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$webpack$2f$loaders$2f$next$2d$flight$2d$loader$2f$server$2d$reference$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["registerServerReference"])(sendInquiry, "60abf99a623d04a5c0f9d2657816cd106b046b1534", null);
}),
];

//# sourceMappingURL=_0ldlgz0i7v-up._.js.map