import React, { Component } from 'react';
import { Provider } from 'react-redux';
import {
  getSystemInfoSync,
  initDevInfo,
  registerDeviceListListener,
} from '@ray-js/ray';
import { devices, dpKit } from './devices';
import { updateThemeType } from './redux/modules/themeSlice';
import { initializeSystemInfo } from './redux/modules/systemInfoSlice';
import store from './redux';
import './styles/index.less';

interface Props {
  devInfo: DevInfo;
  // eslint-disable-next-line react/require-default-props
  extraInfo?: Record<string, any>;
}

interface State {
  devInfo: DevInfo;
}

const composeLayout = (SubComp: React.ComponentType<any>) => {
  const { dispatch } = store;
  return class PanelComponent extends Component<Props, State> {
    async onLaunch() {
      devices.common.init();
      devices.common.onInitialized(device => dpKit.init(device));
      const systemInfo = getSystemInfoSync();
      const { theme } = systemInfo;


      dispatch(initializeSystemInfo(systemInfo));
      dispatch(updateThemeType(theme));

      // 监听设备离在线状态
      const devInfoInitial = await initDevInfo();
      const { devId } = devInfoInitial;

      registerDeviceListListener({ deviceIdList: [devId] });
    }

    render() {
      const { extraInfo } = this.props;

      return (
        <Provider store={store}>
          {/* @ts-ignore */}
          <SubComp extraInfo={extraInfo} {...this.props} />
        </Provider>
      );
    }
  };
};

export default composeLayout;
