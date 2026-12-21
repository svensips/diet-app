# Technical decisions

Newest first. Add an entry when a choice would be hard to guess from the code.

## 2026-12-21: Example planner behind the `Planner` interface

The screens talk to a `Planner`. The first one uses built-in foods and recipes and solves for amounts that hit the ranges, so the whole app can be tried without an account, a key or a network. The Claude version will implement the same interface through a server function.

The app checks every meal's nutrition itself, whichever planner made it.

## 2026-12-21: React with Vite, not Next.js

The first version is a web app on the iPhone home screen and a later version should be an App Store app. A Vite build is plain files, which Capacitor can package for iOS without rewriting the screens. Server functions stay separate and serve both.

## 2026-12-21: Ingredient amounts are for the whole recipe

The slider switch changes only how the ranges are read, per serving or for the whole recipe. If it also changed the meaning of the amounts, flipping it would silently alter how much food goes in.

## 2026-12-21: A slider keeps the user's own choice

Ingredients raise a slider by showing the higher of the user's choice and the floor. The choice itself is stored unchanged, so removing an ingredient brings it back.

## 2026-12-21: Generic ingredients use the lowest values in their group

"Fish" covers both cod and salmon. Using the low end for the slider floor means no range is blocked that some fish could reach.

## 2026-12-21: Data is stored on the device for now

Storage keys include a user id, so data can move to accounts and a database without changing its shape.
