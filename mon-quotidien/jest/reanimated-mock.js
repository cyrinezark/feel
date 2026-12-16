// A small stand-in for react-native-reanimated in tests: its own mock crashes under jest-expo
// with this version. Animations jump straight to their end; views are plain views.
const React = require('react');
const { ScrollView, View, Text } = require('react-native');

const shared = (value) => ({ value, get: () => value, set: () => undefined });
const passThrough = (value) => value;

const AnimatedScrollView = React.forwardRef((props, ref) =>
  React.createElement(ScrollView, { ...props, ref }),
);

module.exports = {
  __esModule: true,
  default: {
    View,
    Text,
    ScrollView: AnimatedScrollView,
    createAnimatedComponent: passThrough,
  },
  Easing: {
    inOut: () => passThrough,
    out: () => passThrough,
    sin: passThrough,
    cubic: passThrough,
    quad: passThrough,
    linear: passThrough,
  },
  interpolate: (value, input, output) => {
    const i = Math.max(0, Math.min(input.length - 1, Math.round(value)));
    return output[input.indexOf(input[i])] ?? output[0];
  },
  interpolateColor: (value, input, output) =>
    output[Math.max(0, Math.min(output.length - 1, Math.round(value)))],
  useAnimatedReaction: () => undefined,
  useAnimatedRef: () => React.useRef(null),
  useAnimatedScrollHandler: () => () => undefined,
  useAnimatedStyle: (make) => make(),
  useReducedMotion: () => true,
  useSharedValue: (value) => React.useRef(shared(value)).current,
  withDelay: (_delay, value) => value,
  withRepeat: passThrough,
  withTiming: passThrough,
  withSpring: passThrough,
  withSequence: (...steps) => steps[steps.length - 1],
};
