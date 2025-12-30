import { GoogleGenAI } from "@google/genai";
import { RoomType, DesignStyle } from "../types";

/**
 * ⚠️ VITE BẮT BUỘC DÙNG import.meta.env
 * Biến môi trường phải bắt đầu bằng VITE_
 */
const API_KEY = import.meta.env.VITE_API_KEY as string;

if (!API_KEY) {
  throw new Error("❌ Thiếu VITE_API_KEY trong Environment Variables");
}

const generateWithRetry = async (
  ai: GoogleGenAI,
  imageData: string,
  prompt: string,
  maxRetries: number = 2
): Promise<{ imageUrl: string; description: string } | null> => {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: {
          parts: [
            {
              inlineData: {
                data: imageData.split(",")[1],
                mimeType: "image/png",
              },
            },
            { text: prompt },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "16:9",
          },
        },
      });

      let imageUrl = "";
      let description = "";

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData?.data) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        }
        if (part.text) {
          description += part.text;
        }
      }

      if (imageUrl) {
        return { imageUrl, description };
      }
    } catch (error) {
      console.error(`❌ Lỗi lần thử ${attempt + 1}:`, error);
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
  return null;
};

export const generateInteriorDesigns = async (
  imageBase64: string,
  roomType: RoomType,
  style: DesignStyle,
  budget: string,
  count: number = 3
): Promise<{ imageUrl: string; description: string }[]> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const finalResults: { imageUrl: string; description: string }[] = [];

  const variations = [
    "Sử dụng gam màu trung tính, tối ưu ánh sáng tự nhiên, đồ nội thất thông minh và tinh tế.",
    "Tạo điểm nhấn bằng vật liệu cao cấp như đá vân mây, gỗ tự nhiên và hệ thống đèn trang trí nghệ thuật.",
    "Bố trí không gian mở, kết hợp cây xanh trong nhà và các mảng tường trang trí độc đáo.",
  ];

  for (let i = 0; i < count; i++) {
    const variationPrompt = variations[i % variations.length];

    const prompt = `YÊU CẦU THIẾT KẾ NỘI THẤT TOÀN CẢNH (PHƯƠNG ÁN ${i + 1}):
1. HIỆN TRẠNG: Phân tích không gian phòng trong ảnh (đang trống hoặc nội thất cũ).
2. NHIỆM VỤ: Thiết kế lại nội thất cho ${roomType} theo phong cách ${style}.
3. QUY TẮC HIỂN THỊ: SỬ DỤNG TỈ LỆ 16:9 (KHUNG HÌNH NGANG). AI hãy dùng góc nhìn rộng (Wide angle perspective) để bao quát toàn bộ chiều ngang và chiều sâu của căn phòng.
4. CHI TIẾT: Thay đổi sàn gỗ/gạch, trang trí tường, trần thạch cao, và bố trí đồ nội thất (sofa, bàn, giường, tủ...) phù hợp với ngân sách khoảng ${budget}.
5. CHẤT LƯỢNG: Ảnh photorealistic siêu nét, vật liệu thật 100%, ánh sáng cinematic.
6. ĐIỂM NHẤN: ${variationPrompt}
7. NGÔN NGỮ: Phản hồi bằng Tiếng Việt mô tả các vật liệu và ý tưởng bài trí.`;

    const result = await generateWithRetry(ai, imageBase64, prompt);

    if (result) {
      finalResults.push({
        imageUrl: result.imageUrl,
        description:
          result.description ||
          `Phương án nội thất ${i + 1}: ${style} cho ${roomType}.`,
      });
    }
  }

  return finalResults;
};

export const editInteriorDesign = async (
  currentImageBase64: string,
  editPrompt: string
): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });

  const prompt = `CHỈNH SỬA NỘI THẤT: "${editPrompt}". 
Phải giữ nguyên góc nhìn toàn cảnh tỉ lệ 16:9. 
Chỉ thay đổi các chi tiết nội thất theo yêu cầu nhưng vẫn đảm bảo sự đồng bộ và thẩm mỹ.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [
        {
          inlineData: {
            data: currentImageBase64.split(",")[1],
            mimeType: "image/png",
          },
        },
        { text: prompt },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData?.data) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  return null;
};
