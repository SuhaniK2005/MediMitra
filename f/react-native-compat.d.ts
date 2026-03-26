/**
 * react-native-compat.d.ts
 *
 * Compatibility shim for React Native 0.81 + TypeScript 5.x.
 *
 * React Native 0.81 declares its native components (View, Text, ScrollView, etc.)
 * using a `Constructor<NativeMethods>` mixin pattern that strips the standard
 * `React.Component` instance shape. TypeScript 5.x's stricter JSX class-component
 * check (TS2786) therefore rejects them.
 *
 * This file augments the global React.Component class to re-add the missing
 * members, satisfying the JSX checker without changing any runtime behaviour.
 */
import 'react';

declare module 'react' {
  interface Component<P = {}, S = {}, SS = any> {
    /** @deprecated – kept for backward compatibility with class component runtime */ 
    context: any;
    setState<K extends keyof S>(
      state:
        | ((prevState: Readonly<S>, props: Readonly<P>) => Pick<S, K> | S | null)
        | (Pick<S, K> | S | null),
      callback?: () => void,
    ): void;
    forceUpdate(callback?: () => void): void;
    render(): React.ReactNode;
    readonly props: Readonly<P>;
    readonly refs: { [key: string]: React.ReactInstance };
    readonly state: Readonly<S>;
  }
}
