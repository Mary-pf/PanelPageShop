import React from 'react';

import Switch from '../form/switch';
import Input from '../form/input';


const AuthFormikControl = (props) => {
    switch (props.control) {
        case 'input':
            return <Input {...props}/>
        case 'switch':
            return <Switch {...props}/>
        default:
            return null
    }
}

export default AuthFormikControl;