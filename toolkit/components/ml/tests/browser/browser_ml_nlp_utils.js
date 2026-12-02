/* Any copyright is dedicated to the Public Domain.
http://creativecommons.org/publicdomain/zero/1.0/ */
"use strict";

const { cosSim } = ChromeUtils.importESModule(
  "chrome://global/content/ml/NLPUtils.sys.mjs"
);

function isEqualWithTolerance(a, b, tolerance = 0.00001) {
  return Math.abs(a - b) < tolerance;
}

add_task(async function test_cos_sim() {
  const a = [1, 1];
  const b = [1, 1, 1, 1, 1];
  const c = [0, 0, 0, 0, 0];
  const d = [-1, -1];

  // test similarity
  Assert.ok(isEqualWithTolerance(cosSim(a, a), 1));
  Assert.ok(isEqualWithTolerance(cosSim(b, b), 1));
  Assert.ok(isEqualWithTolerance(cosSim([], []), 0));
  Assert.ok(isEqualWithTolerance(cosSim(b, c), 0));
  Assert.ok(isEqualWithTolerance(cosSim(a, d), -1));
  Assert.ok(
    isEqualWithTolerance(cosSim([1, 2, 3, 4, 5], [5, 4, 3, 2, 1]), 0.63636364)
  );

  // test errors
  const expectedError = /Error/;
  Assert.throws(() => cosSim(a, []), expectedError);
  Assert.throws(() => cosSim([], a), expectedError);
});
