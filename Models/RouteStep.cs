// File: Models/RouteStep.cs
namespace codeCamp25.Models;

/// <summary>
/// Represents a single step in a calculated route, including coordinates and a textual instruction.
/// </summary>
public record RouteStep(double Longitude, double Latitude, string Instruction);