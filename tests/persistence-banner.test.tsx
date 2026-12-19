import { render, screen } from "@testing-library/react-native";

import { PersistenceErrorBanner } from "../src/components/PersistenceErrorBanner.tsx";

test("[REQ-SCR-001] PersistenceErrorBanner hides when message is null", async () => {
  const { toJSON } = await render(<PersistenceErrorBanner message={null} />);
  expect(toJSON()).toBeNull();
});

test("[REQ-SCR-001] PersistenceErrorBanner shows non-blocking retry copy", async () => {
  await render(<PersistenceErrorBanner message="disk full" />);
  expect(
    screen.getByLabelText("Persistence error: disk full"),
  ).toBeTruthy();
  expect(
    screen.getByText("Could not save on this device. Will retry."),
  ).toBeTruthy();
});
