const multer = require("multer");

class UploadMiddleware {
  constructor() {
    this.upload = multer({
      storage: multer.memoryStorage(),
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
        files: 5, // максимум 5 файлов за раз
      },
      fileFilter: (req, file, cb) => {
        // Разрешенные типы файлов
        const allowedMimes = [
          "image/jpeg",
          "image/png",
          "image/gif",
          "image/webp",
          "video/mp4",
          "video/webm",
          "video/ogg",
          "audio/mp3",
          "audio/wav",
          "audio/ogg",
          "application/pdf",
          "text/plain",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ];

        if (allowedMimes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new Error(`File type ${file.mimetype} is not allowed`), false);
        }
      },
    });
  }
  getUpload() {
    return this.upload;
  }
  middlewareSingle() {
    return this.upload.single("file");
  }
  middlewareArray() {
    return this.upload.array("files", 5);
  }
  middlewareFields() {
    return this.upload.fields([{ name: "file", maxCount: 1 }, { name: "files", maxCount: 5 }]);
  }
  middlewareAny() {
    return this.upload.any();
  }
}

module.exports = { UploadMiddleware };
