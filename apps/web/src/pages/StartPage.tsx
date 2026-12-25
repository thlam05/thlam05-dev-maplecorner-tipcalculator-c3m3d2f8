import { useId, useState } from "react";
import { CircleAlert } from "lucide-react";
import { CenteredLayout } from "@/components/layout/centered-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BILL_ERROR, PEOPLE_ERROR, calculate, formatCents, parseBill, parsePeople, type TipPct } from "@/lib/tip";

const TIP_OPTIONS: TipPct[] = [10, 15, 20];

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p id={id} className="flex items-start gap-1.5 text-sm text-destructive">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export default function StartPage() {
  const billId = useId();
  const peopleId = useId();
  const [bill, setBill] = useState("");
  const [people, setPeople] = useState("");
  const [tip, setTip] = useState<TipPct | null>(null);
  const [billTouched, setBillTouched] = useState(false);
  const [peopleTouched, setPeopleTouched] = useState(false);

  const parsedBill = parseBill(bill);
  const parsedPeople = parsePeople(people);
  const billError = billTouched && !parsedBill.ok;
  const peopleError = peopleTouched && !parsedPeople.ok;
  const result =
    parsedBill.ok && parsedPeople.ok && tip !== null
      ? calculate(parsedBill.cents, tip, parsedPeople.n)
      : null;

  return (
    <CenteredLayout>
      <Card>
        <CardHeader>
          <CardTitle>
            <h1 className="text-xl">Tip Calculator</h1>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor={billId}>Bill amount</Label>
            <Input
              id={billId}
              inputMode="decimal"
              autoComplete="off"
              value={bill}
              onChange={(e) => setBill(e.target.value)}
              onBlur={() => setBillTouched(true)}
              aria-invalid={billError}
              aria-describedby={billError ? `${billId}-error` : undefined}
            />
            {billError ? <FieldError id={`${billId}-error`} message={BILL_ERROR} /> : null}
          </div>

          <div role="group" aria-labelledby={`${billId}-tip`} className="space-y-2">
            <span id={`${billId}-tip`} className="text-sm font-medium">
              Tip
            </span>
            <div className="grid grid-cols-3 gap-2">
              {TIP_OPTIONS.map((pct) => (
                <Button
                  key={pct}
                  type="button"
                  variant={tip === pct ? "default" : "outline"}
                  aria-pressed={tip === pct}
                  onClick={() => setTip(pct)}
                >
                  {pct}%
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor={peopleId}>Number of people</Label>
            <Input
              id={peopleId}
              inputMode="numeric"
              autoComplete="off"
              value={people}
              onChange={(e) => setPeople(e.target.value)}
              onBlur={() => setPeopleTouched(true)}
              aria-invalid={peopleError}
              aria-describedby={peopleError ? `${peopleId}-error` : undefined}
            />
            {peopleError ? <FieldError id={`${peopleId}-error`} message={PEOPLE_ERROR} /> : null}
          </div>

          {result && !billError && !peopleError ? (
            <dl className="space-y-2 border-t border-border pt-4" aria-label="Results">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Tip</dt>
                <dd className="font-medium">{formatCents(result.tipCents)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Total</dt>
                <dd className="font-medium">{formatCents(result.totalCents)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Per person</dt>
                <dd className="font-medium">{formatCents(result.perPersonCents)}</dd>
              </div>
            </dl>
          ) : null}
        </CardContent>
      </Card>
    </CenteredLayout>
  );
}
