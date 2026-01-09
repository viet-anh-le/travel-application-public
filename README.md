# Nomado (VAD) - Trợ Lý Du Lịch AI Thông Minh 🇻

**Nomado** là ứng dụng di động được xây dựng bằng React Native, tích hợp trí tuệ nhân tạo (AI) và công nghệ nhận diện giọng nói (Voice Activity Detection - VAD) để hỗ trợ người dùng khám phá, lên kế hoạch và trải nghiệm du lịch tại 3 thành phố Hà Nội, Đà Nẵng, thành phố Hồ Chí Minh.

Dự án sử dụng kiến trúc **Native Module** tùy chỉnh trên Android để xử lý âm thanh thời gian thực và mô hình ONNX để phát hiện giọng nói ngay cả khi ứng dụng chạy nền.

---

## Tính năng nổi bật

### 1. Trợ lý ảo thông minh (Voice Assistant)

- **Voice Activity Detection (VAD):** Tự động phát hiện giọng nói người dùng bằng mô hình Silero VAD (ONNX) chạy offline trên thiết bị.
- **Speech-to-Text (STT):** Truyền âm thanh thời gian thực qua WebSocket để chuyển đổi giọng nói thành văn bản.
- **Hoạt động nền (Background Service):** Khả năng lắng nghe và kích hoạt ứng dụng ngay cả khi đang ở màn hình khóa hoặc chạy nền (yêu cầu quyền Foreground Service).
- **RAG Chatbot:** Trả lời câu hỏi về du lịch dựa trên dữ liệu thực tế (địa điểm, món ăn, thời tiết).

### 2. Khám phá & Lên kế hoạch

- **Gợi ý thông minh:** Tìm kiếm địa điểm, món ăn, lễ hội và nơi lưu trú.
- **Lịch trình tự động:** AI tự động tạo lịch trình du lịch chi tiết theo ngày.
- **Google Calendar Sync:** Đồng bộ lịch trình chuyến đi trực tiếp vào Google Calendar của người dùng.

### 3. Xác thực & Người dùng

- Đăng nhập/Đăng ký qua Email (xác thực OTP).
- Đăng nhập nhanh bằng **Google**.
- Quản lý hồ sơ cá nhân.

### 4. Quản trị (Admin Portal)

- Import dữ liệu Knowledge Base cho AI.

## Kiến trúc & Công nghệ

### Frontend (React Native)

- **Core:** React Native 0.82.1, TypeScript.
- **State Management:** Zustand (có persist storage).
- **UI/Styling:** NativeWind (TailwindCSS), Lucide Icons, Vector Icons.
- **Navigation:** React Navigation (Native Stack, Bottom Tabs).
- **Network:** Axios (Interceptors cho Auth token).
- **Markdown:** `react-native-markdown-display` để hiển thị câu trả lời từ AI.

### Native Modules (Android - Kotlin)

- **VAD Engine:** Tích hợp `onnxruntime-react-native` và logic xử lý âm thanh raw PCM chạy ngầm.
- **WebSocket Streaming:** Sử dụng OkHttp để stream audio tới server STT.
- **Foreground Service:** `RunningService.kt` giúp app duy trì kết nối mic khi chạy nền.

---

## Cài đặt và Chạy dự án

### 1. Yêu cầu môi trường

- Node.js >= 18
- JDK 17
- Android Studio (cài đặt SDK và NDK)
- Xcode (nếu chạy iOS)
- CocoaPods (cho iOS)

### 2. Cài đặt Dependencies

```bash
npm install
```

### 3. Chạy ứng dụng trên android

```bash
npx react-native start
npx react-native run-android (dev)
npx react-native run-android --mode Release (production)
```

- Để ứng dụng có thể lauch từ foreground

* Người dùng cần cho phép **Mở cửa sổ mới khi chạy trong nền**
