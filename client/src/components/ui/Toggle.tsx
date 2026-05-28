import { useRef, useEffect } from 'react'
import { TouchableOpacity, Animated, StyleSheet, View } from 'react-native'
import { useTheme } from '@/lib/theme'
import { radius } from '@/constants/tokens'

interface ToggleProps {
  value: boolean
  onValueChange: (val: boolean) => void
  disabled?: boolean
}

const TRACK_W = 48
const TRACK_H = 28
const KNOB_SIZE = 22
const KNOB_OFF = 3
const KNOB_ON = TRACK_W - KNOB_SIZE - KNOB_OFF

export function Toggle({ value, onValueChange, disabled }: ToggleProps) {
  const theme = useTheme()
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current

  useEffect(() => {
    Animated.spring(anim, {
      toValue: value ? 1 : 0,
      useNativeDriver: false,
      friction: 10,
    }).start()
  }, [value, anim])

  const trackBg = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [theme.neutral300, theme.primary],
  })

  const knobX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [KNOB_OFF, KNOB_ON],
  })

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => { if (!disabled) onValueChange(!value) }}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
    >
      <Animated.View style={[styles.track, { backgroundColor: trackBg, opacity: disabled ? 0.5 : 1 }]}>
        <Animated.View
          style={[
            styles.knob,
            { left: knobX, backgroundColor: value ? '#fff' : '#f5f5f5' },
          ]}
        />
      </Animated.View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  track: {
    width: TRACK_W,
    height: TRACK_H,
    borderRadius: TRACK_H / 2,
    justifyContent: 'center',
    paddingHorizontal: 0,
  },
  knob: {
    position: 'absolute',
    width: KNOB_SIZE,
    height: KNOB_SIZE,
    borderRadius: KNOB_SIZE / 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
})
