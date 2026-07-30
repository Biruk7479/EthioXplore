declare module 'react-native-vector-icons/Ionicons' {
  import { ComponentType } from 'react';
  import { TextProps } from 'react-native';

  type IconProps = TextProps & {
    name: string;
    size?: number;
    color?: string;
  };

  const Icon: ComponentType<IconProps>;
  export default Icon;
}

declare module 'react-native-swiper-flatlist' {
  import { ComponentType, RefAttributes } from 'react';
  import { FlatListProps } from 'react-native';

  export type SwiperFlatListRefProps = {
    scrollToIndex: (params: { index: number; animated?: boolean }) => void;
  };

  export type SwiperFlatListProps<ItemT = unknown> = FlatListProps<ItemT> & {
    index?: number;
    showPagination?: boolean;
    onChangeIndex?: (params: { index: number; prevIndex: number }) => void;
  };

  export const SwiperFlatList: ComponentType<
    SwiperFlatListProps & RefAttributes<SwiperFlatListRefProps>
  >;
  export default SwiperFlatList;
}
