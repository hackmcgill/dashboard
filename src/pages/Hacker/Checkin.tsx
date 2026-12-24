import React from 'react';
import HackerCheckin from '../../features/Checkin/HackerCheckin';
import WithToasterContainer from '../../shared/HOC/withToaster';

const CheckinPage: React.FC = () => <HackerCheckin />;

export default WithToasterContainer(CheckinPage);
