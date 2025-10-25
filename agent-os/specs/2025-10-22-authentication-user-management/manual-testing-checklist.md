# Manual Testing Checklist: Authentication & User Management

## Overview
This checklist covers manual testing scenarios for the Authentication & User Management feature. Use this document to verify all authentication workflows, UI/UX elements, accessibility, and cross-browser compatibility.

**Test Environment:**
- Application URL: `http://localhost:3000` (development) or production URL
- Test Browsers: Chrome, Firefox, Safari, Edge
- Test Devices: Desktop, Tablet, Mobile (iPhone/Android)

---

## 1. Sign Up Flow

### 1.1 Valid Sign Up
- [ ] Navigate to `/auth/signup`
- [ ] Fill in email: `test.user@example.com`
- [ ] Fill in password: `password123` (minimum 8 characters)
- [ ] Fill in first name: `Test`
- [ ] Fill in last name: `User`
- [ ] Click "Create Account" button
- [ ] Verify loading state shows "Creating account..."
- [ ] Verify redirect to dashboard (`/`)
- [ ] Verify user is authenticated

**Expected Result:** User account created successfully and redirected to dashboard.

### 1.2 Sign Up with Minimal Data
- [ ] Navigate to `/auth/signup`
- [ ] Fill in email: `minimal@example.com`
- [ ] Fill in password: `password123`
- [ ] Leave first name and last name empty
- [ ] Click "Create Account" button
- [ ] Verify successful sign up and redirect

**Expected Result:** Sign up succeeds without first/last name.

### 1.3 Sign Up with Duplicate Email
- [ ] Navigate to `/auth/signup`
- [ ] Fill in email with an already registered email
- [ ] Fill in password: `password123`
- [ ] Click "Create Account" button
- [ ] Verify error message: "This email is already registered. Please sign in instead."
- [ ] Verify no redirect occurs

**Expected Result:** Error message displayed, user not created.

### 1.4 Sign Up Validation Errors
- [ ] Navigate to `/auth/signup`
- [ ] Try submitting with empty email
- [ ] Verify error: "Please enter a valid email address"
- [ ] Try submitting with invalid email format (e.g., "notanemail")
- [ ] Verify email validation error
- [ ] Try submitting with password less than 8 characters
- [ ] Verify error: "Password must be at least 8 characters long"

**Expected Result:** Inline validation errors shown for each field.

---

## 2. Sign In Flow

### 2.1 Valid Sign In
- [ ] Navigate to `/auth/signin`
- [ ] Fill in email with registered email
- [ ] Fill in correct password
- [ ] Click "Sign In" button
- [ ] Verify loading state shows "Signing in..."
- [ ] Verify redirect to dashboard (`/`)
- [ ] Verify user is authenticated

**Expected Result:** User signed in successfully and redirected to dashboard.

### 2.2 Sign In with Incorrect Password
- [ ] Navigate to `/auth/signin`
- [ ] Fill in email with registered email
- [ ] Fill in incorrect password
- [ ] Click "Sign In" button
- [ ] Verify error message: "Incorrect email or password. Please try again."
- [ ] Verify no redirect occurs
- [ ] Verify password field is cleared or remains filled (based on implementation)

**Expected Result:** Error message displayed, no session created.

### 2.3 Sign In with Non-Existent Email
- [ ] Navigate to `/auth/signin`
- [ ] Fill in email that doesn't exist: `nonexistent@example.com`
- [ ] Fill in any password
- [ ] Click "Sign In" button
- [ ] Verify error message: "Incorrect email or password. Please try again."

**Expected Result:** Same error message as incorrect password (security best practice).

### 2.4 Case-Insensitive Email Login
- [ ] Navigate to `/auth/signin`
- [ ] Fill in email with UPPERCASE: `TEST@EXAMPLE.COM`
- [ ] Fill in correct password
- [ ] Click "Sign In" button
- [ ] Verify successful sign in

**Expected Result:** Email case doesn't matter, sign in succeeds.

---

## 3. Session Persistence

### 3.1 Session After Browser Refresh
- [ ] Sign in to the application
- [ ] Navigate to dashboard
- [ ] Refresh the page (F5 or Cmd+R)
- [ ] Verify user remains authenticated
- [ ] Verify session data still available (check navbar shows user avatar)

**Expected Result:** Session persists after page reload.

### 3.2 Session After Closing and Reopening Browser
- [ ] Sign in to the application
- [ ] Close the browser completely
- [ ] Reopen browser and navigate to application
- [ ] Verify user is still authenticated (within 30-day window)

**Expected Result:** Session persists across browser sessions for 30 days.

### 3.3 Session After Browser Tab Close
- [ ] Sign in to the application
- [ ] Close the browser tab (not entire browser)
- [ ] Open new tab and navigate to application
- [ ] Verify user is still authenticated

**Expected Result:** Session persists across tabs.

---

## 4. Protected Route Access

### 4.1 Unauthenticated Access to Protected Route
- [ ] Sign out if currently signed in
- [ ] Navigate directly to `/profile`
- [ ] Verify redirect to `/auth/signin`
- [ ] Verify callback URL preserved: `/auth/signin?callbackUrl=%2Fprofile`

**Expected Result:** Unauthenticated users redirected to sign in with return URL.

### 4.2 Authenticated Access to Protected Route
- [ ] Sign in to the application
- [ ] Navigate to `/profile`
- [ ] Verify page loads successfully
- [ ] Verify profile information displayed

**Expected Result:** Authenticated users can access protected routes.

### 4.3 Authenticated User Redirected from Auth Pages
- [ ] Sign in to the application
- [ ] Navigate to `/auth/signin`
- [ ] Verify redirect to dashboard (`/`)
- [ ] Navigate to `/auth/signup`
- [ ] Verify redirect to dashboard (`/`)

**Expected Result:** Authenticated users cannot access auth pages.

---

## 5. Profile Page

### 5.1 View Profile with Complete Data
- [ ] Sign in with user that has firstName and lastName
- [ ] Navigate to `/profile` or click "My Profile" from navbar
- [ ] Verify page heading: "My Profile"
- [ ] Verify email displayed correctly
- [ ] Verify first name displayed
- [ ] Verify last name displayed
- [ ] Verify avatar badge shows correct initials (e.g., "JD" for John Doe)
- [ ] Verify "Member since" date displayed in format: "Month Day, Year"

**Expected Result:** All user information displayed correctly.

### 5.2 View Profile with Minimal Data
- [ ] Sign in with user that has no firstName or lastName
- [ ] Navigate to `/profile`
- [ ] Verify email displayed
- [ ] Verify avatar badge shows email-based initials (e.g., "TE" for test@example.com)
- [ ] Verify first name and last name fields NOT displayed
- [ ] Verify "Member since" date displayed

**Expected Result:** Profile displays correctly with minimal data.

### 5.3 Profile is View-Only
- [ ] Navigate to `/profile`
- [ ] Verify NO edit buttons or forms present
- [ ] Verify all fields are read-only

**Expected Result:** Profile page is view-only, no edit functionality.

---

## 6. Navigation and Sign Out

### 6.1 Navigation Bar Display
- [ ] Sign in to the application
- [ ] Verify navbar appears at top of page
- [ ] Verify "FrontHub" logo/text on left
- [ ] Verify user avatar badge on right
- [ ] Verify avatar shows correct initials

**Expected Result:** Navbar displays correctly for authenticated users.

### 6.2 User Menu Dropdown
- [ ] Click on avatar badge in navbar
- [ ] Verify dropdown menu opens
- [ ] Verify "My Profile" link present
- [ ] Verify "Sign Out" button present
- [ ] Click outside dropdown to close
- [ ] Verify dropdown closes

**Expected Result:** User menu dropdown works correctly.

### 6.3 Navigate to Profile from Menu
- [ ] Click avatar badge
- [ ] Click "My Profile" link
- [ ] Verify redirect to `/profile`
- [ ] Verify profile page loads

**Expected Result:** Navigation to profile works.

### 6.4 Sign Out Functionality
- [ ] Sign in to the application
- [ ] Click avatar badge
- [ ] Click "Sign Out" button
- [ ] Verify redirect to `/auth/signin`
- [ ] Verify user is no longer authenticated
- [ ] Try accessing `/profile`
- [ ] Verify redirect to sign in page

**Expected Result:** Sign out clears session and redirects to sign in.

---

## 7. Avatar Generation

### 7.1 Avatar from First and Last Name
- [ ] Create user with firstName: "John", lastName: "Doe"
- [ ] Verify avatar shows "JD"
- [ ] Check profile page avatar
- [ ] Check navbar avatar
- [ ] Both should show "JD"

**Expected Result:** Avatar generated from both names.

### 7.2 Avatar from First Name Only
- [ ] Create user with firstName: "Jane", lastName: ""
- [ ] Verify avatar shows "JA" (first 2 letters of first name)

**Expected Result:** Avatar uses first name when last name empty.

### 7.3 Avatar from Email
- [ ] Create user with firstName: "", lastName: "", email: "test@example.com"
- [ ] Verify avatar shows "TE" (first 2 letters of email)

**Expected Result:** Avatar falls back to email.

### 7.4 Avatar Uppercase
- [ ] Create user with lowercase name: "john doe"
- [ ] Verify avatar shows "JD" in uppercase

**Expected Result:** Avatar initials always uppercase.

---

## 8. Responsive Design

### 8.1 Mobile View (< 768px)
- [ ] Resize browser to mobile width or use mobile device
- [ ] Navigate to `/auth/signin`
- [ ] Verify auth card is full-width with padding
- [ ] Verify form fields are touch-friendly (min 44x44px)
- [ ] Test sign in form submission
- [ ] Navigate to `/profile`
- [ ] Verify profile displays correctly on mobile
- [ ] Verify navbar adapts to mobile (hamburger menu if implemented)

**Expected Result:** All pages responsive on mobile.

### 8.2 Tablet View (768px - 1024px)
- [ ] Resize browser to tablet width
- [ ] Navigate to auth pages
- [ ] Verify centered card layout with max-width
- [ ] Navigate to profile
- [ ] Verify profile layout works on tablet

**Expected Result:** All pages responsive on tablet.

### 8.3 Desktop View (> 1024px)
- [ ] View application on desktop
- [ ] Verify generous spacing
- [ ] Verify centered layouts
- [ ] Verify navbar spans full width

**Expected Result:** All pages responsive on desktop.

---

## 9. Accessibility

### 9.1 Keyboard Navigation
- [ ] Navigate to `/auth/signin`
- [ ] Use Tab key to navigate through form
- [ ] Verify focus indicators visible on all fields and buttons
- [ ] Use Enter key to submit form
- [ ] Verify form submits correctly
- [ ] Navigate to profile using Tab
- [ ] Navigate navbar dropdown using Tab and Enter
- [ ] Verify sign out works with keyboard

**Expected Result:** All interactive elements keyboard accessible.

### 9.2 Screen Reader Compatibility
- [ ] Enable screen reader (VoiceOver on Mac, NVDA on Windows)
- [ ] Navigate to `/auth/signin`
- [ ] Verify all form labels announced correctly
- [ ] Submit form with errors
- [ ] Verify error messages announced (aria-live region)
- [ ] Navigate to profile
- [ ] Verify all content accessible to screen reader

**Expected Result:** All content accessible to screen readers.

### 9.3 Form Labels and ARIA
- [ ] Inspect sign in form
- [ ] Verify all inputs have associated labels (for attribute matches id)
- [ ] Verify error messages linked to fields (aria-describedby)
- [ ] Verify buttons have descriptive text
- [ ] Verify semantic HTML used (nav, main, header, form)

**Expected Result:** Proper ARIA and semantic HTML throughout.

### 9.4 Color Contrast
- [ ] Use browser accessibility tools (Lighthouse, axe)
- [ ] Verify all text meets WCAG AA contrast ratio (4.5:1 for normal text)
- [ ] Verify error text is readable
- [ ] Verify button text is readable

**Expected Result:** All text meets WCAG AA contrast requirements.

---

## 10. Form Validation

### 10.1 Email Validation
- [ ] Navigate to sign in or sign up form
- [ ] Try submitting without email
- [ ] Verify error: "Please enter a valid email address"
- [ ] Try email without @ symbol: "testexample.com"
- [ ] Verify email validation error
- [ ] Try email without domain: "test@"
- [ ] Verify email validation error
- [ ] Try valid email: "test@example.com"
- [ ] Verify no validation error

**Expected Result:** Email validation works correctly.

### 10.2 Password Validation
- [ ] Navigate to sign up form
- [ ] Try password with 7 characters: "pass123"
- [ ] Verify error: "Password must be at least 8 characters long"
- [ ] Try password with 8 characters: "password"
- [ ] Verify no validation error
- [ ] Try password with special characters: "P@ssw0rd!"
- [ ] Verify accepts special characters

**Expected Result:** Password validation enforces minimum 8 characters.

### 10.3 Loading States
- [ ] Navigate to sign in form
- [ ] Fill in valid credentials
- [ ] Click submit button
- [ ] Verify button shows loading text: "Signing in..."
- [ ] Verify button is disabled during loading
- [ ] Verify can't submit form multiple times

**Expected Result:** Loading states prevent duplicate submissions.

---

## 11. Browser Compatibility

### 11.1 Chrome (Latest)
- [ ] Test all above scenarios in Chrome
- [ ] Verify all features work correctly
- [ ] Note any issues: _______________

### 11.2 Firefox (Latest)
- [ ] Test critical flows in Firefox
- [ ] Sign up, sign in, profile view, sign out
- [ ] Verify all features work correctly
- [ ] Note any issues: _______________

### 11.3 Safari (Latest)
- [ ] Test critical flows in Safari
- [ ] Sign up, sign in, profile view, sign out
- [ ] Verify all features work correctly
- [ ] Note any issues: _______________

### 11.4 Edge (Latest)
- [ ] Test critical flows in Edge
- [ ] Sign up, sign in, profile view, sign out
- [ ] Verify all features work correctly
- [ ] Note any issues: _______________

---

## 12. Device Testing

### 12.1 iPhone
- [ ] Test sign up flow on iPhone
- [ ] Test sign in flow
- [ ] Test profile view
- [ ] Test navbar and navigation
- [ ] Verify touch targets are adequate (min 44x44px)

**Expected Result:** All features work on iPhone.

### 12.2 Android
- [ ] Test sign up flow on Android
- [ ] Test sign in flow
- [ ] Test profile view
- [ ] Test navbar and navigation

**Expected Result:** All features work on Android.

### 12.3 Tablet (iPad or Android Tablet)
- [ ] Test all critical flows on tablet
- [ ] Verify layout adapts correctly
- [ ] Verify touch interactions work

**Expected Result:** All features work on tablet.

---

## 13. Security Checks

### 13.1 Password Security
- [ ] Sign up with new user
- [ ] Check database (if access available)
- [ ] Verify password is hashed (bcrypt pattern: starts with $2a$, $2b$, or $2y$)
- [ ] Verify plaintext password NOT stored

**Expected Result:** Passwords stored as bcrypt hashes only.

### 13.2 Session Security
- [ ] Sign in to application
- [ ] Open browser developer tools
- [ ] Check cookies
- [ ] Verify session cookie has httpOnly flag
- [ ] Verify session cookie has secure flag (in production)
- [ ] Verify session cookie has sameSite attribute

**Expected Result:** Session cookies configured securely.

### 13.3 Error Message Security
- [ ] Try signing in with non-existent email
- [ ] Try signing in with wrong password
- [ ] Verify both show same error: "Incorrect email or password"
- [ ] Verify error doesn't reveal whether email exists

**Expected Result:** Error messages don't leak information.

---

## 14. Edge Cases

### 14.1 Special Characters in Names
- [ ] Sign up with first name: "José"
- [ ] Sign up with last name: "O'Brien"
- [ ] Verify names stored and displayed correctly
- [ ] Verify avatar generation handles special characters

**Expected Result:** Special characters handled correctly.

### 14.2 Very Long Names
- [ ] Sign up with very long first name (50+ characters)
- [ ] Sign up with very long last name
- [ ] Verify names display correctly (may truncate)
- [ ] Verify avatar still generated correctly

**Expected Result:** Long names handled gracefully.

### 14.3 Extra Whitespace
- [ ] Sign up with email: "  test@example.com  " (leading/trailing spaces)
- [ ] Verify whitespace trimmed
- [ ] Sign up with name: "  John  " (leading/trailing spaces)
- [ ] Verify whitespace trimmed

**Expected Result:** Whitespace automatically trimmed.

---

## Test Results Summary

**Tester:** _______________
**Date:** _______________
**Environment:** _______________ (Development / Staging / Production)

**Total Test Cases:** 100+
**Passed:** _______________
**Failed:** _______________
**Blocked:** _______________

**Critical Issues Found:**
1. _______________
2. _______________
3. _______________

**Minor Issues Found:**
1. _______________
2. _______________
3. _______________

**Overall Assessment:**
- [ ] Ready for production
- [ ] Minor fixes needed
- [ ] Major fixes needed
- [ ] Requires retesting

**Notes:**
_______________________________________________________________________________
_______________________________________________________________________________
_______________________________________________________________________________
