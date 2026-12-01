// Đọc thông tin video ngay trên trình duyệt (E1): thời lượng, kích thước, ảnh bìa JPEG lấy từ khung hình đầu.

export interface VideoMeta {
  durationMs: number;
  width: number;
  height: number;
  poster: Blob;
}

const POSTER_AT_SECONDS = 0.1;
const POSTER_QUALITY = 0.85;

export function readVideoMeta(file: Blob): Promise<VideoMeta> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    const fail = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Trình duyệt không đọc được video này (thử xuất lại dạng MP4 H.264).'));
    };
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.onerror = fail;
    video.onloadedmetadata = () => {
      video.currentTime = Math.min(POSTER_AT_SECONDS, video.duration / 2);
    };
    video.onseeked = () => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d')?.drawImage(video, 0, 0);
      canvas.toBlob(
        (poster) => {
          URL.revokeObjectURL(url);
          if (!poster) return fail();
          resolve({
            durationMs: Math.round(video.duration * 1000),
            width: video.videoWidth,
            height: video.videoHeight,
            poster,
          });
        },
        'image/jpeg',
        POSTER_QUALITY,
      );
    };
    video.src = url;
  });
}

/** PUT thẳng lên link ký sẵn của R2, báo % tiến trình. Bucket R2 phải bật CORS cho tên miền admin (PUT, Content-Type). */
export function putWithProgress(
  url: string,
  body: Blob,
  contentType: string,
  onProgress?: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.setRequestHeader('Content-Type', contentType);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`Tải video lên kho thất bại (mã ${xhr.status}).`));
    xhr.onerror = () =>
      reject(new Error('Mất kết nối khi tải video lên kho (kiểm tra CORS của bucket R2).'));
    xhr.send(body);
  });
}
