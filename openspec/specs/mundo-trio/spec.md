# mundo-trio Specification

## Purpose

TBD - created by archiving change issue-266-mundo-trio. Update Purpose after archive.

## Requirements

### Requirement: Represent the table of three with countable pieces
Mundo Trío SHALL teach 3×1 to 3×10 with distinct arrangements. The inverse, when present, SHALL preserve the identity and quantity of the pieces.

#### Scenario: Count direct and inverse layouts
- **GIVEN** a child arranges the three groups for 3×4
- **WHEN** the direct and transposed arrangements are counted
- **THEN** the same twelve paddles form three groups of four and four groups of three
- **AND** both counts highlight the same four trios in order

#### Scenario: Neither the first round nor the square duplicates an arrangement
- **GIVEN** the 3×1 or 3×3 round
- **WHEN** the child reaches the explanation
- **THEN** only the direct arrangement is required
- **AND** the 3×1 guidance counts one, two, three
- **AND** one chick hatches only upon the first accepted correct answer to 3×3

### Requirement: Invite correction and finish at the stable
The world SHALL accept retries without loss of progress and SHALL unlock the medal only after ten distinct correct answers in the stable challenge.

#### Scenario: Fail and correct a final answer
- **GIVEN** three horses entered the first corral
- **WHEN** the child answers the next fact incorrectly and reloads
- **THEN** the same corral remains full and the next fact stays unanswered
- **AND** a correct answer fills only the next corral with three horses
- **AND** repeating the old input does not fill an extra corral

#### Scenario: Return to the open map
- **GIVEN** a profile without medals
- **WHEN** the child chooses Mundo Trío
- **THEN** 3×1 can be started without completing other worlds
- **AND** after filling all ten corrals the child receives the medal and can return to the map without another series
