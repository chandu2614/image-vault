import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export interface Image {
    id: string;
    title: string;
    creator: Principal;
    blob: ExternalBlob;
    isLocked: boolean;
    pinHash?: Uint8Array;
    uploadTime: Time;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteImage(blobId: string): Promise<void>;
    getAllImages(): Promise<Array<Image>>;
    getAllImagesByTitle(): Promise<Array<Image>>;
    getAllUserImages(): Promise<Array<Image>>;
    getCallerUserRole(): Promise<UserRole>;
    getImage(blobId: string): Promise<Image | null>;
    getLockedImagesMetadata(): Promise<Array<[string, [ExternalBlob, string]]>>;
    getUnlockedImages(): Promise<Array<Image>>;
    isCallerAdmin(): Promise<boolean>;
    lockImage(blobId: string): Promise<void>;
    unlockImage(blobId: string): Promise<void>;
    uploadImage(title: string, blob: ExternalBlob): Promise<string>;
}
