import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet } from 'react-native';

export default function Toast({ message, type = 'success', visible, onHide }) {
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            Animated.sequence([
                Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
                Animated.delay(2000),
                Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
            ]).start(() => onHide?.());
        }
    }, [visible]);

    if (!visible) return null;

    return (
        <Animated.View style={[styles.container, styles[type], { opacity }]}>
            <Text style={styles.text}>
                {type === 'success' ? '✅ ' : type === 'error' ? '❌ ' : 'ℹ️ '}
                {message}
            </Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 100,
        left: 20,
        right: 20,
        padding: 14,
        borderRadius: 14,
        zIndex: 999,
        alignItems: 'center',
    },
    success: {
        backgroundColor: 'rgba(74,222,128,0.15)',
        borderWidth: 0.5,
        borderColor: 'rgba(74,222,128,0.4)',
    },
    error: {
        backgroundColor: 'rgba(248,113,113,0.15)',
        borderWidth: 0.5,
        borderColor: 'rgba(248,113,113,0.4)',
    },
    info: {
        backgroundColor: 'rgba(99,102,241,0.15)',
        borderWidth: 0.5,
        borderColor: 'rgba(99,102,241,0.4)',
    },
    text: { color: '#fff', fontSize: 13, fontWeight: '600', textAlign: 'center' },
});