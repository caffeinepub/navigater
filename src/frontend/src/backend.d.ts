import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Vitals {
    breathingRate: bigint;
    temperature: number;
    bloodPressure: string;
    heartRate: bigint;
}
export interface TriageSession {
    userId?: Principal;
    createdAt: bigint;
    language: string;
    updatedAt: bigint;
    medicalHistory: MedicalHistory;
    triageResult?: [Variant_red_green_yellow, string];
    symptoms: Array<[string, string]>;
    sessionId: string;
    bodyPart: string;
    personalInfo: PersonalInfo;
    vitals: Vitals;
}
export interface PersonalInfo {
    ageRange: string;
    gender: string;
    location: string;
}
export interface UserProfile {
    name: string;
}
export interface MedicalHistory {
    medications: Array<string>;
    conditions: Array<string>;
    pastProcedures: Array<string>;
    allergies: Array<string>;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_red_green_yellow {
    red = "red",
    green = "green",
    yellow = "yellow"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createSession(session: TriageSession): Promise<string>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getSession(sessionId: string): Promise<TriageSession>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listAllSessions(): Promise<Array<TriageSession>>;
    listUserSessions(): Promise<Array<TriageSession>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateSession(sessionId: string, session: TriageSession): Promise<void>;
}
