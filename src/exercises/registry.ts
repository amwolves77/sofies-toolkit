import { lazy } from "react";
import type { ComponentType } from "react";
import type { ExProps } from "./common";
import NumberLine from "./NumberLine";
import NumberSense from "./NumberSense";
import Mental from "./Mental";
import Multiply from "./Multiply";
import Clock from "./Clock";
import TimeDetective from "./TimeDetective";
import Shopping from "./Shopping";
import Money from "./Money";
import Kitchen from "./Kitchen";
import Fractions from "./Fractions";
import Estimate from "./Estimate";
import Directions from "./Directions";
import MapExplorer from "./MapExplorer";
import Planner from "./Planner";
import Games from "./Games";
void lazy;
export const EXERCISE_COMPONENTS: Record<string, ComponentType<ExProps>> = {
  numberline: NumberLine, numbersense: NumberSense, mental: Mental, multiply: Multiply, clock: Clock, timedetective: TimeDetective,
  shopping: Shopping, money: Money, kitchen: Kitchen, fractions: Fractions, estimate: Estimate, directions: Directions, map: MapExplorer, planner: Planner, games: Games,
};
