/*
  # Add DELETE policy for admins on applications

  Allows admin users to delete job applications from the admin panel.
*/

CREATE POLICY "Admins can delete applications"
  ON applications FOR DELETE
  TO authenticated
  USING (get_is_admin());
