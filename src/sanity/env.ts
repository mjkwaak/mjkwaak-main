// 공개돼도 되는 값 (비밀 키 아님). .env.local 이 없으면 기본값 사용
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "hbgs9o79";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-11-01";
