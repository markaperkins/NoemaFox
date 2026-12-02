/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this file,
 * You can obtain one at http://mozilla.org/MPL/2.0/. */

import { cardContextTypes } from "../../Card/types.mjs";
// eslint-disable-next-line no-shadow
import { CSSTransition, TransitionGroup } from "react-transition-group";
import React from "react";

// Animation time is mirrored in DSContextFooter.scss
const ANIMATION_DURATION = 3000;

const TransitionWrapper = ({ icon, fluentID, ...transitionProps }) => {
  const nodeRef = React.useRef(null);

  return (
    <CSSTransition
      nodeRef={nodeRef}
      timeout={ANIMATION_DURATION}
      classNames="story-animate"
      {...transitionProps}
    >
      <div ref={nodeRef}>
        <StatusMessage icon={icon} fluentID={fluentID} />
      </div>
    </CSSTransition>
  );
};

export const DSMessageLabel = props => {
  const { context, context_type, mayHaveSectionsCards } = props;
  const { icon, fluentID } = cardContextTypes[context_type] || {};

  if (!context && context_type && !mayHaveSectionsCards) {
    return (
      <TransitionGroup component={null}>
        <TransitionWrapper key={fluentID} icon={icon} fluentID={fluentID} />
      </TransitionGroup>
    );
  }

  return null;
};

export const StatusMessage = ({ icon, fluentID }) => (
  <div className="status-message">
    <span
      aria-haspopup="true"
      className={`story-badge-icon icon icon-${icon}`}
    />
    <div className="story-context-label" data-l10n-id={fluentID} />
  </div>
);

export function DSContextFooter({ context, context_type, mayHaveSectionsCards }) {
  const message = DSMessageLabel({ context, context_type, mayHaveSectionsCards });
  return context_type !== "pocket" && message ? (
    <div className="story-footer">{message}</div>
  ) : null;
}

export const DSMessageFooter = props => {
  const { context, context_type } = props;

  const dsMessageLabel = DSMessageLabel({
    context,
    context_type,
  });

  // This case is specific and already displayed to the user elsewhere.
  if (!dsMessageLabel) {
    return null;
  }

  return <div className="story-footer">{dsMessageLabel}</div>;
};
