import { markRaw } from 'vue'
import {
  AppstoreOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CloseOutlined,
  DesktopOutlined,
  DoubleRightOutlined,
  HomeOutlined,
  LoadingOutlined,
  LockOutlined,
  BgColorsOutlined,
  BulbOutlined,
  ReloadOutlined,
  SearchOutlined,
  SettingOutlined,
  UserOutlined
} from '@ant-design/icons-vue'

const iconMap = {
  House: HomeOutlined,
  Monitor: DesktopOutlined,
  Setting: SettingOutlined,
  Grid: AppstoreOutlined,
  User: UserOutlined,
  Close: CloseOutlined,
  Refresh: ReloadOutlined,
  Lock: LockOutlined,
  ArrowLeft: ArrowLeftOutlined,
  ArrowRight: ArrowRightOutlined,
  Search: SearchOutlined,
  Sunny: BulbOutlined,
  Moon: BgColorsOutlined,
  Loading: LoadingOutlined,
  DArrowRight: DoubleRightOutlined
}

export function getAntdIcon(iconName) {
  if (!iconName) return null
  const component = iconMap[iconName] || AppstoreOutlined
  return markRaw(component)
}

export {
  AppstoreOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CloseOutlined,
  DesktopOutlined,
  DoubleRightOutlined,
  HomeOutlined,
  LoadingOutlined,
  LockOutlined,
  BgColorsOutlined,
  BulbOutlined,
  ReloadOutlined,
  SearchOutlined,
  SettingOutlined,
  UserOutlined
}
