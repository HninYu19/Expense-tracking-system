import React from 'react';
import PropTypes from 'prop-types';
import { getInitials } from '../../utils/helper';

const CharAvatar = ({ fullName, width, height, style }) => {
    const getInitials = (name) => {
        if (!name) return '';
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <div className={`${width || 'w-12'} ${height || 'h-12'} ${style || ''} bg-gray-400 rounded-full flex items-center justify-center`}>
            {getInitials(fullName || "")}
        </div>
    );
};

export default CharAvatar;
