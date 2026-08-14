package main

import "testing"

func TestEnvironmentOrDefault(t *testing.T) {
	t.Setenv("CALCULATOR_TEST_VALUE", "configured")
	if got := environmentOrDefault("CALCULATOR_TEST_VALUE", "fallback"); got != "configured" {
		t.Errorf("environmentOrDefault() = %q, want configured", got)
	}

	t.Setenv("CALCULATOR_TEST_VALUE", "")
	if got := environmentOrDefault("CALCULATOR_TEST_VALUE", "fallback"); got != "fallback" {
		t.Errorf("environmentOrDefault() = %q, want fallback", got)
	}
}
