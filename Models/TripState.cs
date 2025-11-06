// File: Models/TripState.cs
namespace codeCamp25.Models;

// Represents a single step or "leg" of the journey.
public class TripLeg
{
    public int Sequence { get; set; }
    public string ActionTaken { get; set; } = string.Empty;
    public double StartLatitude { get; set; }
    public double StartLongitude { get; set; }
    public double EndLatitude { get; set; }
    public double EndLongitude { get; set; }
}

// Represents the entire trip, holding a list of all the legs.
public class TripState
{
    public List<TripLeg> Legs { get; set; } = new();
}