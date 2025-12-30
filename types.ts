
export enum RoomType {
  LivingRoom = 'Phòng khách',
  Bedroom = 'Phòng ngủ',
  Kitchen = 'Phòng bếp',
  DiningRoom = 'Phòng ăn',
  Bathroom = 'Phòng tắm',
  Workspace = 'Phòng làm việc',
  FullHouse = 'Căn hộ/Studio'
}

export enum DesignStyle {
  Modern = 'Hiện đại',
  Neoclassical = 'Tân cổ điển',
  Minimalist = 'Tối giản',
  Industrial = 'Công nghiệp',
  Scandinavian = 'Bắc Âu',
  Traditional = 'Truyền thống',
  Luxury = 'Sang trọng'
}

export interface DesignSuggestion {
  id: string;
  imageUrl: string;
  title: string;
  description: string;
  estimatedCost: string;
}

export interface DesignFormData {
  roomType: RoomType;
  style: DesignStyle;
  budget: string;
  image: string | null;
}
