import { Detail, Icon, ActionPanel, Action } from "@raycast/api";
import { useEffect, useState } from "react";

const RADAR_ANIMATED_URL =
  "https://image.buienradar.nl/2.0/image/animation/RadarMapRainNL?extension=gif&width=400&height=400";
const FEED_URL = "https://data.buienradar.nl/2.0/feed/json";

interface StationMeasurement {
  stationname: string;
  regio: string;
  temperature: number;
  feeltemperature: number;
  groundtemperature: number;
  humidity: number;
  windspeed: number;
  windspeedBft: number;
  winddirection: string;
  windgusts: number;
  airpressure: number;
  visibility: number;
  weatherdescription: string;
  sunpower: number;
  rainFallLastHour: number;
  rainFallLast24Hour: number;
  iconurl: string;
  timestamp: string;
}

interface ForecastDay {
  day: string;
  mintemperature: string;
  maxtemperature: string;
  rainChance: number;
  sunChance: number;
  weatherdescription: string;
  wind: number;
  windDirection: string;
}

interface BuienradarData {
  actual: {
    sunrise: string;
    sunset: string;
    stationmeasurements: StationMeasurement[];
  };
  forecast: {
    weatherreport: {
      title: string;
      summary: string;
    };
    fivedayforecast: ForecastDay[];
  };
}

function windDirectionIcon(dir: string): Icon {
  const map: Record<string, Icon> = {
    N: Icon.ArrowUp,
    NNO: Icon.ArrowUp,
    NO: Icon.ArrowUpCircleFilled,
    ONO: Icon.ArrowUpCircleFilled,
    O: Icon.ArrowRight,
    OZO: Icon.ArrowDownCircleFilled,
    ZO: Icon.ArrowDownCircleFilled,
    ZZO: Icon.ArrowDown,
    Z: Icon.ArrowDown,
    ZZW: Icon.ArrowDown,
    ZW: Icon.ArrowDownCircleFilled,
    WZW: Icon.ArrowDownCircleFilled,
    W: Icon.ArrowLeft,
    WNW: Icon.ArrowUpCircleFilled,
    NW: Icon.ArrowUpCircleFilled,
    NNW: Icon.ArrowUp,
  };
  return map[dir] ?? Icon.ArrowRight;
}

export default function Command() {
  const [data, setData] = useState<BuienradarData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(FEED_URL)
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  const cacheBust = `${RADAR_ANIMATED_URL}&t=${Date.now()}`;
  const markdown = `![Radar](${cacheBust})`;

  // Use De Bilt as default station (central Netherlands)
  const station = data?.actual?.stationmeasurements?.find((s) => s.regio === "Utrecht");
  const forecast = data?.forecast?.fivedayforecast;

  return (
    <Detail
      isLoading={isLoading}
      markdown={markdown}
      metadata={
        station ? (
          <Detail.Metadata>
            <Detail.Metadata.Link title="Bron" text="buienradar.nl" target="https://www.buienradar.nl" />
            <Detail.Metadata.Separator />
            <Detail.Metadata.Label title="Locatie" text={station.regio} />
            <Detail.Metadata.Label title="Weer" text={station.weatherdescription} />
            <Detail.Metadata.Separator />
            <Detail.Metadata.Label
              title="Temperatuur"
              text={`${station.temperature}°C`}
              icon={Icon.Temperature}
            />
            <Detail.Metadata.Label
              title="Gevoelstemperatuur"
              text={`${station.feeltemperature}°C`}
            />
            <Detail.Metadata.Label
              title="Luchtvochtigheid"
              text={`${station.humidity}%`}
              icon={Icon.Raindrop}
            />
            <Detail.Metadata.Label
              title="Wind"
              text={`${station.winddirection} ${station.windspeedBft} Bft (${station.windspeed} m/s)`}
              icon={windDirectionIcon(station.winddirection)}
            />
            <Detail.Metadata.Label
              title="Windstoten"
              text={`${station.windgusts} m/s`}
            />
            <Detail.Metadata.Label
              title="Luchtdruk"
              text={`${station.airpressure} hPa`}
              icon={Icon.Gauge}
            />
            <Detail.Metadata.Label
              title="Zicht"
              text={`${station.visibility} m`}
              icon={Icon.Eye}
            />
            <Detail.Metadata.Label
              title="Neerslag (afgelopen uur)"
              text={`${station.rainFallLastHour} mm`}
            />
            <Detail.Metadata.Label
              title="Neerslag (24u)"
              text={`${station.rainFallLast24Hour} mm`}
            />
            <Detail.Metadata.Separator />
            <Detail.Metadata.Label
              title="Zonsopkomst"
              text={data?.actual?.sunrise ? new Date(data.actual.sunrise).toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" }) : "-"}
              icon={Icon.Sun}
            />
            <Detail.Metadata.Label
              title="Zonsondergang"
              text={data?.actual?.sunset ? new Date(data.actual.sunset).toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" }) : "-"}
              icon={Icon.Moon}
            />
            {forecast && forecast.length > 0 && (
              <>
                <Detail.Metadata.Separator />
                <Detail.Metadata.Label title="Verwachting" text="" />
                {forecast.slice(0, 5).map((day) => (
                  <Detail.Metadata.Label
                    key={day.day}
                    title={new Date(day.day).toLocaleDateString("nl-NL", { weekday: "short", day: "numeric", month: "short" })}
                    text={`${day.mintemperature}° / ${day.maxtemperature}° — ${day.weatherdescription}`}
                  />
                ))}
              </>
            )}
          </Detail.Metadata>
        ) : null
      }
      actions={
        <ActionPanel>
          <Action.OpenInBrowser url="https://www.buienradar.nl" />
          <Action.CopyToClipboard title="Copy Image URL" content={RADAR_ANIMATED_URL} />
        </ActionPanel>
      }
    />
  );
}
