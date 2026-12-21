import { QRCodeSVG } from "qrcode.react";
import logoBiohazard from "../assets/biohazard.png";
import type { LabelData } from "../types/label";
import { compactDin, displayedCharacteristics } from "../utils/format";
import {
  biohazardMessage,
  fullName,
  qrPayload,
  recipientHeading,
  relatedDonorLines,
  storageMessage,
  usageMessage,
  volumeLines,
} from "../utils/labelText";
import { DinText } from "./DinText";
import { IsbtBarcode } from "./IsbtBarcode";
import * as S from "./styles/label10x10.styles";

interface Label10x10Props {
  label: LabelData;
}

/** Étiquette de base ISBT 128 (format 10 × 10). */
export const Label10x10 = ({ label }: Label10x10Props) => {
  const { collection, product, donation, expiry } = label;
  const biohazard = biohazardMessage(donation.biohazardLevel);
  const donorLines = relatedDonorLines(label);
  const [volumeLine1, volumeLine2] = volumeLines(label);

  return (
    <S.InitialLabelContainer data-testid="label-10x10">
      <S.LabelInner>
        <S.OddLabel>
          <S.ContentRight>
            <IsbtBarcode value={compactDin(collection.din)} width={1} height={34} />
            <DinText din={collection.din} styles={S} />
          </S.ContentRight>
          <S.CenterText>
            Collection Center or Registry
            <br />
            <S.Span>{collection.center}</S.Span>
          </S.CenterText>
          <S.FloatContent>
            <S.Span className="text text-left">
              Collection
              <br />
              Date/Time
            </S.Span>
            <S.Span>
              <IsbtBarcode value={collection.date.barcode} width={1.4} height={34} fontSize={9} />
            </S.Span>
          </S.FloatContent>
          <S.DateLabel>{collection.date.local}</S.DateLabel>
          <S.DateLabel>({collection.date.utc})</S.DateLabel>
          <S.CenterText>
            Do Not Irradiate
            <br />
            Do Not Use Leukoreduction Filter
          </S.CenterText>
        </S.OddLabel>

        <S.EvenLabel>
          <S.FloatContent>
            <IsbtBarcode value={donation.bloodGroupBarcode} width={1.57} height={34} fontSize={9} />
            <S.BloodGroup>
              <S.CenterText className="group">{donation.aboGroup}</S.CenterText>
              <S.CenterText>RhD {donation.rhD}</S.CenterText>
            </S.BloodGroup>
          </S.FloatContent>
          <S.Info>
            <div className="libele">
              {biohazard && (
                <S.Biohazard>
                  <S.Logo>
                    <img src={logoBiohazard} alt="Biohazard" />
                  </S.Logo>
                  <br />
                  {biohazard}
                </S.Biohazard>
              )}
              {usageMessage(label)}
            </div>
            {donorLines.length > 0 && (
              <div>
                {donorLines.map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </div>
            )}
          </S.Info>
        </S.EvenLabel>

        <S.OddLabel>
          <S.ContentRight>
            <S.FloatContent>
              <S.Span className="text text-left" />
              <IsbtBarcode value={product.code} width={1.4} height={34} fontSize={9} />
            </S.FloatContent>
          </S.ContentRight>
          <S.ProducCodeContent>
            <S.Title>
              {product.name}
              {product.forTransplant && <S.Span>, for transplant</S.Span>}
            </S.Title>
            <S.ProducCodetext>
              {displayedCharacteristics(product.characteristics).map((item) => (
                <span key={item}>
                  {item}
                  <br />
                </span>
              ))}
              See Accompanying Documentation
            </S.ProducCodetext>
            <S.Volume>
              {volumeLine1}
              <br />
              {volumeLine2}
            </S.Volume>
            <S.ProducCodetext>{storageMessage(label)}</S.ProducCodetext>
          </S.ProducCodeContent>
        </S.OddLabel>

        <S.EvenLabel>
          <S.FloatContent>
            <S.Span>
              <IsbtBarcode value={expiry.date.barcode} width={1.4} height={34} fontSize={9} />
            </S.Span>
            <S.Span className="text text-right">Expiry Date and Time</S.Span>
          </S.FloatContent>
          <S.DateLabel>{expiry.date.local}</S.DateLabel>
          <S.DateLabel>({expiry.date.utc})</S.DateLabel>
          <S.Info>
            <S.Recipient>
              {recipientHeading(label)}
              <br />
              {fullName(expiry.recipient)}
              <br />
              Recipient ID: {expiry.recipient.id}
              <br />
              Date of Birth: {expiry.recipient.dateOfBirth}
            </S.Recipient>
            <div>{expiry.processingFacility}</div>
          </S.Info>
        </S.EvenLabel>

        <S.QRCodeBlock>
          <QRCodeSVG value={qrPayload(label)} size={40} />
        </S.QRCodeBlock>
        <S.SecCode>SEC: {label.sec}</S.SecCode>
      </S.LabelInner>
    </S.InitialLabelContainer>
  );
};
