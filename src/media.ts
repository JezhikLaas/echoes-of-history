const VIDEO_EXTENSIONS = /\.(mp4|m4v|webm|ogv)$/i;

/** Whether a vision's file is played as a video. Query string and fragment are ignored. */
export function isVideo(path: string | null | undefined): boolean {
    return !!path && VIDEO_EXTENSIONS.test(path.split(/[?#]/)[0]);
}
